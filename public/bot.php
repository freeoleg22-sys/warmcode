<?php
/**
 * Чат-бот MAX — обработчик событий (вебхук).
 *
 * Подписка бота — команда curl в deploy/README-DEPLOY.txt.
 * События:
 *   bot_started     — приветствие, кнопка на мини-приложение, клиент в базе
 *   message_created — ответ ИИ, переписка в bot_messages, обращение в bot_requests
 *
 * База и модель — общие: db.php, llm.php, config.php в корне сайта.
 * На любой запрос отвечает HTTP 200 за 30 секунд.
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/llm.php';

$BOT_FALLBACK = 'Кажется, я перегрелся и не смог ответить. Позвоните нам: +7 996 708-28-57 — поможем сразу.';
$MAX_API_BASE = 'https://platform-api2.max.ru';

function bot_ok()
{
    http_response_code(200);
    echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------- Конфиг ---------- */
$config = array();
try {
    $loaded = load_config();
    if (is_array($loaded)) {
        $config = $loaded;
    }
} catch (Throwable $e) {
    error_log('bot.php: config: ' . $e->getMessage());
    bot_ok(); /* без конфига выходим молча, чтобы MAX не повторял запрос */
}

/* ---------- Секрет подписки (если задан) ---------- */
$secret = trim((string) ($config['MAX_WEBHOOK_SECRET'] ?? ''));
if ($secret !== '') {
    $header = (string) ($_SERVER['HTTP_X_MAX_BOT_API_SECRET'] ?? '');
    if (!hash_equals($secret, $header)) {
        http_response_code(403);
        echo json_encode(['ok' => false], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false], JSON_UNESCAPED_UNICODE);
    exit;
}

$update = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($update)) {
    bot_ok();
}

$type = (string) ($update['update_type'] ?? '');

/* ---------- Отправка сообщения от имени бота ---------- */
function bot_send(array $config, $userId, $text, $attachments = null)
{
    $token = trim((string) ($config['MAX_BOT_TOKEN'] ?? ''));
    $userId = (int) $userId;
    if ($token === '' || $userId <= 0) {
        return;
    }

    $payload = array('text' => mb_substr((string) $text, 0, 4000));
    if (is_array($attachments)) {
        $payload['attachments'] = $attachments;
    }

    $ch = curl_init('https://platform-api2.max.ru/messages?' . http_build_query(array('user_id' => $userId)));
    curl_setopt_array($ch, array(
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => array(
            'Content-Type: application/json',
            'Authorization: ' . $token,
        ),
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
    ));
    curl_exec($ch);
    $err = curl_error($ch);
    curl_close($ch);
    if ($err !== '') {
        error_log('bot.php: MAX API: ' . $err);
    }
}

/* ---------- Обращение клиента: одна открытая строка на диалог ---------- */
function bot_upsert_request($userId, $username, $name, $message)
{
    $userId = (int) $userId;
    $pdo = db();

    $stmt = $pdo->prepare(
        "SELECT id FROM bot_requests WHERE max_user_id = ? AND status = 'new' ORDER BY id DESC LIMIT 1"
    );
    $stmt->execute(array($userId));
    $openId = $stmt->fetchColumn();

    if ($openId) {
        $stmt = $pdo->prepare(
            "UPDATE bot_requests SET message = LEFT(CONCAT(IFNULL(message, ''), ' | ', ?), 4000)," .
            " messages_count = messages_count + 1 WHERE id = ?"
        );
        $stmt->execute(array($message, (int) $openId));
        return;
    }

    db_insert('bot_requests', array(
        'max_user_id' => $userId,
        'max_username' => $username,
        'name' => $name,
        'message' => mb_substr((string) $message, 0, 4000),
        'messages_count' => 1,
    ));
}

/* ---------- Обработка события ---------- */
try {
    db_migrate();

    if ($type === 'bot_started') {
        $user = isset($update['user']) && is_array($update['user']) ? $update['user'] : array();
        $userId = (int) ($user['user_id'] ?? ($update['chat_id'] ?? 0));
        $name = trim((string) ($user['name'] ?? ''));
        $username = isset($user['username']) ? (string) $user['username'] : null;

        if ($userId > 0) {
            bot_upsert_request($userId, $username, $name !== '' ? $name : null, 'Запустил бота');

            $appUrl = trim((string) ($config['MAX_APP_URL'] ?? ''));
            $attachments = null;
            if ($appUrl !== '') {
                $attachments = array(array(
                    'type' => 'inline_keyboard',
                    'payload' => array('buttons' => array(array(
                        'type' => 'link',
                        'text' => 'Открыть мини-приложение',
                        'url' => $appUrl,
                    ))),
                ));
            }

            bot_send(
                $config,
                $userId,
                "Здравствуйте! Я ИИ-помощник студии «Тёплый Код»: отвечу на вопросы об услугах, ценах и сроках.\n" .
                "Заявку удобнее оставить в мини-приложении — там же услуги и расчёт за 48 часов.",
                $attachments
            );
        }
        bot_ok();
    }

    if ($type === 'message_created') {
        $message = isset($update['message']) && is_array($update['message']) ? $update['message'] : array();
        $sender = isset($message['sender']) && is_array($message['sender']) ? $message['sender'] : array();
        $recipient = isset($message['recipient']) && is_array($message['recipient']) ? $message['recipient'] : array();

        /* Только личный диалог; свои сообщения, чаты и каналы не трогаем */
        $chatType = (string) ($recipient['chat_type'] ?? 'dialog');
        if (!empty($sender['is_bot']) || $chatType !== 'dialog') {
            bot_ok();
        }

        $userId = (int) ($sender['user_id'] ?? 0);
        $text = trim((string) ($message['body']['text'] ?? ''));
        if ($userId <= 0 || $text === '') {
            bot_ok();
        }

        $username = isset($sender['username']) ? (string) $sender['username'] : null;
        $name = trim((string) ($sender['first_name'] ?? ''));

        /* История диалога для ИИ */
        $limit = max(1, (int) ($config['LLM_HISTORY_LIMIT'] ?? 8));
        $stmt = db()->prepare(
            'SELECT role, content FROM bot_messages WHERE max_user_id = ? ORDER BY id DESC LIMIT ' . $limit
        );
        $stmt->execute(array($userId));
        $rows = $stmt->fetchAll();
        $history = array();
        foreach (array_reverse($rows) as $row) {
            if (in_array($row['role'], array('user', 'assistant'), true) && $row['content'] !== '') {
                $history[] = array('role' => $row['role'], 'content' => $row['content']);
            }
        }

        db_insert('bot_messages', array('max_user_id' => $userId, 'role' => 'user', 'content' => $text));
        bot_upsert_request($userId, $username, $name !== '' ? $name : null, $text);

        try {
            $reply = llm_reply($config, $text, $history, 20);
        } catch (Throwable $e) {
            error_log('bot.php: LLM: ' . $e->getMessage());
            $reply = $BOT_FALLBACK;
        }

        db_insert('bot_messages', array('max_user_id' => $userId, 'role' => 'assistant', 'content' => $reply));
        bot_send($config, $userId, $reply);
    }
} catch (Throwable $e) {
    error_log('bot.php: ' . $e->getMessage());
}

bot_ok();
