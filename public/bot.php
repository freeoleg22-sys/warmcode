<?php
/**
 * Чат-бот MAX — вебхук. Единый ИИ-консультант и общая база.
 *
 * MAX присылает сюда события (POST, объект Update) после подписки:
 *   curl -X POST "https://platform-api2.max.ru/subscriptions" \
 *     -H "Authorization: <токен бота>" \
 *     -H "Content-Type: application/json" \
 *     -d '{"url":"https://devalab.ru/bot.php",
 *          "update_types":["message_created","bot_started"],
 *          "secret":"<секрет из config.php>"}'
 *
 * Что делает:
 *   — bot_started    : приветствие + кнопка на мини-приложение, клиент в базе
 *   — message_created: ответ ИИ (та же модель и промпт, что в чате),
 *                       переписка в bot_messages, обращение в bot_requests
 *
 * Таблицы — в общей базе (db.php): bot_requests, bot_messages.
 * Должен отвечать HTTP 200 за 30 секунд.
 *
 * Требуется исходящий HTTPS к platform-api2.max.ru (с сертификатами
 * Минцифры в доверенных на хостинге).
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/llm.php';

const MAX_API_BASE = 'https://platform-api2.max.ru';
const BOT_FALLBACK = 'Кажется, я перегрелся и не смог ответить. Позвоните нам: +7 996 708-28-57 — поможем сразу.';

function respond_ok(): never
{
    http_response_code(200);
    echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------- Конфиг ---------- */
try {
    $config = load_config();
} catch (Throwable $e) {
    error_log('bot.php: config.php not found');
    respond_ok(); /* без конфига молча выходим, чтобы MAX не повторял запросы */
}

/* ---------- Проверка секрета подписки ---------- */
$secret = trim((string) ($config['MAX_WEBHOOK_SECRET'] ?? '));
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
    respond_ok();
}

$type = (string) ($update['update_type'] ?? '');

/* ---------- Отправка сообщения от имени бота ---------- */
function max_send(array $config, int $userId, string $text, ?array $attachments = null): void
{
    $token = trim((string) ($config['MAX_BOT_TOKEN'] ?? ''));
    if ($token === '' || $userId <= 0) {
        return;
    }

    $payload = ['text' => mb_substr($text, 0, 4000)];
    if ($attachments !== null) {
        $payload['attachments'] = $attachments;
    }

    $url = MAX_API_BASE . '/messages?' . http_build_query(['user_id' => $userId]);
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Authorization: ' . $token,
        ],
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
    ]);
    curl_exec($ch);
    $err = curl_error($ch);
    curl_close($ch);
    if ($err !== '') {
        error_log('bot.php: MAX API error: ' . $err);
    }
}

/* ---------- Обращение клиента: одна открытая строка на диалог ---------- */
function bot_upsert_request(int $userId, ?string $username, ?string $name, string $message): void
{
    $pdo = db();

    $stmt = $pdo->prepare(
        "SELECT id FROM bot_requests WHERE max_user_id = ? AND status = 'new' ORDER BY id DESC LIMIT 1"
    );
    $stmt->execute([$userId]);
    $openId = $stmt->fetchColumn();

    if ($openId) {
        $pdo->prepare(
            "UPDATE bot_requests
             SET message = LEFT(CONCAT(IFNULL(message, ''), '\n\n', ?), 4000),
                 messages_count = messages_count + 1
             WHERE id = ?"
        )->execute([$message, (int) $openId]);
        return;
    }

    db_insert('bot_requests', [
        'max_user_id' => $userId,
        'max_username' => $username,
        'name' => $name,
        'message' => mb_substr($message, 0, 4000),
        'messages_count' => 1,
    ]);
}

try {
    db_migrate();

    /* ----- Пользователь запустил бота ----- */
    if ($type === 'bot_started') {
        $user = $update['user'] ?? [];
        $userId = (int) ($user['user_id'] ?? $update['chat_id'] ?? 0);
        $name = trim((string) ($user['name'] ?? '')) ?: null;

        if ($userId > 0) {
            bot_upsert_request($userId, isset($user['username']) ? (string) $user['username'] : null, $name, 'Запустил бота');

            $appUrl = trim((string) ($config['MAX_APP_URL'] ?? ''));
            $attachments = $appUrl !== '' ? [[
                'type' => 'inline_keyboard',
                'payload' => ['buttons' => [[
                    'type' => 'link',
                    'text' => 'Открыть мини-приложение',
                    'url' => $appUrl,
                ]]],
            ]] : null;

            max_send(
                $config,
                $userId,
                "Здравствуйте! Я ИИ-помощник студии «Тёплый Код»: отвечу на вопросы об услугах, ценах и сроках.\n" .
                "Заявку удобнее оставить в мини-приложении — там же услуги и расчёт за 48 часов.",
                $attachments
            );
        }
        respond_ok();
    }

    /* ----- Новое сообщение ----- */
    if ($type === 'message_created') {
        $message = $update['message'] ?? [];
        $sender = $message['sender'] ?? [];
        $recipient = $message['recipient'] ?? [];

        /* Свои сообщения и чаты/каналы не обрабатываем — только личный диалог */
        $chatType = (string) ($recipient['chat_type'] ?? 'dialog');
        if (!empty($sender['is_bot']) || $chatType !== 'dialog') {
            respond_ok();
        }

        $userId = (int) ($sender['user_id'] ?? 0);
        $text = trim((string) ($message['body']['text'] ?? ''));
        if ($userId <= 0 || $text === '') {
            respond_ok();
        }

        $username = isset($sender['username']) ? (string) $sender['username'] : null;
        $name = trim((string) ($sender['first_name'] ?? '')) ?: null;

        /* История диалога для ИИ */
        $limit = max(1, (int) ($config['LLM_HISTORY_LIMIT'] ?? 8));
        $stmt = db()->prepare(
            'SELECT role, content FROM bot_messages WHERE max_user_id = ? ORDER BY id DESC LIMIT ' . $limit
        );
        $stmt->execute([$userId]);
        $history = array_reverse($stmt->fetchAll());
        $history = array_values(array_filter($history, static fn($m) =>
            in_array($m['role'], ['user', 'assistant'], true) && $m['content'] !== ''
        ));

        db_insert('bot_messages', ['max_user_id' => $userId, 'role' => 'user', 'content' => $text]);
        bot_upsert_request($userId, $username, $name, $text);

        try {
            $reply = llm_reply($config, $text, $history, 20);
        } catch (Throwable $e) {
            error_log('bot.php: LLM error: ' . $e->getMessage());
            $reply = BOT_FALLBACK;
        }

        db_insert('bot_messages', ['max_user_id' => $userId, 'role' => 'assistant', 'content' => $reply]);
        max_send($config, $userId, $reply);
    }
} catch (Throwable $e) {
    error_log('bot.php: ' . $e->getMessage());
}

respond_ok();
