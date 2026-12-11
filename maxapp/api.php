<?php
/**
 * Мини-приложение MAX «Тёплый Код» — приём заявок.
 *
 * POST /maxapp/api.php  { initData, name, contact, service, message, platform, phoneAuth }
 *   → 200 {ok: true, id}
 *   → 4xx/5xx {ok: false, error}
 *
 * 1. Валидирует initData подписью HMAC-SHA256 по официальному алгоритму MAX
 *    (https://dev.max.ru/docs/webapps/validation/) — если в config.php задан
 *    MAX_BOT_TOKEN.
 * 2. Сохраняет заявку в таблицу maxapp_requests общей базы (db.php в корне
 *    сайта). Схема применяется миграциями (db_migrate).
 *
 * Единый config.php лежит в корне сайта; db.php ищет его в своей папке
 * и выше — поэтому приложение работает и в подпапке maxapp/, и в корне
 * поддомена.
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

/* ---------- Общие модули: в своей папке или на уровень выше ---------- */
$rootDir = is_file(__DIR__ . '/db.php') ? __DIR__ : __DIR__ . '/..';
require_once $rootDir . '/db.php';

/* ---------- Конфиг ---------- */
try {
    $config = load_config();
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'config.php not found'], JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------- CORS: домены из ALLOWED_ORIGINS ---------- */
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = $config['ALLOWED_ORIGINS'] ?? [];
if (is_string($allowedOrigins)) {
    $allowedOrigins = [$allowedOrigins];
}
if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
    http_response_code(204);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method not allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------- Валидация initData (официальный алгоритм MAX) ---------- */
/**
 * @param string $appData  строка window.WebApp.initData (key=value&…)
 * @param string $botToken токен бота, чьё мини-приложение запущено
 * @param int    $maxAge   максимум «свежести» данных, секунд (рекомендация MAX — час)
 */
function validate_max_init_data(string $appData, string $botToken, int $maxAge = 3600): bool
{
    if ($appData === '' || $botToken === '') {
        return false;
    }

    // key=value → массив, URL-декодирование значений
    $params = [];
    foreach (explode('&', $appData) as $pair) {
        $idx = strpos($pair, '=');
        if ($idx === false || $idx === 0) {
            return false;
        }
        $key = substr($pair, 0, $idx);
        if (array_key_exists($key, $params)) {
            return false; // дубликат параметра
        }
        $params[$key] = urldecode(substr($pair, $idx + 1));
    }

    // hash — ровно один
    if (!isset($params['hash'])) {
        return false;
    }
    $originalHash = $params['hash'];
    unset($params['hash']);

    // сортировка по ключу a→z, строка key=value через \n
    ksort($params);
    $lines = [];
    foreach ($params as $k => $v) {
        $lines[] = $k . '=' . $v;
    }
    $launchParams = implode("\n", $lines);

    // secret_key = HMAC_SHA256("WebAppData", BOT_TOKEN)
    $secretKey = hash_hmac('sha256', $botToken, 'WebAppData', true);
    // hash = hex(HMAC_SHA256(secret_key, launch_params))
    $hash = bin2hex(hash_hmac('sha256', $launchParams, $secretKey, true));

    if (!hash_equals($hash, $originalHash)) {
        return false;
    }

    // данные не старше $maxAge секунд
    $authDate = (string) ($params['auth_date'] ?? '');
    return preg_match('/^[0-9]+$/D', $authDate) === 1
        && (time() - (int) $authDate) <= $maxAge;
}

/* ---------- Разбор тела запроса ---------- */
$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'invalid json'], JSON_UNESCAPED_UNICODE);
    exit;
}

$name = trim((string) ($body['name'] ?? ''));
$contact = trim((string) ($body['contact'] ?? ''));
$service = trim((string) ($body['service'] ?? ''));
$message = trim((string) ($body['message'] ?? ''));
$platform = trim((string) ($body['platform'] ?? ''));
$initData = (string) ($body['initData'] ?? '');
$phoneAuth = is_array($body['phoneAuth'] ?? null) ? $body['phoneAuth'] : null;

if ($name === '' || $contact === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'name и contact обязательны'], JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------- Данные пользователя MAX ---------- */
$phoneVerified = 0;
$maxUserId = null;
$maxUsername = null;
$maxName = null;

if ($initData !== '') {
    $trusted = [];
    foreach (explode('&', $initData) as $pair) {
        $idx = strpos($pair, '=');
        if ($idx !== false) {
            $trusted[urldecode(substr($pair, 0, $idx))] = urldecode(substr($pair, $idx + 1));
        }
    }
    if (isset($trusted['user'])) {
        $u = json_decode($trusted['user'], true);
        if (is_array($u)) {
            $maxUserId = isset($u['id']) ? (int) $u['id'] : null;
            $maxUsername = isset($u['username']) ? (string) $u['username'] : null;
            $maxName = trim(($u['first_name'] ?? '') . ' ' . ($u['last_name'] ?? '')) ?: null;
        }
    }
}

$botToken = trim((string) ($config['MAX_BOT_TOKEN'] ?? ''));
$validated = 0;

if ($botToken !== '' && $initData !== '') {
    if (!validate_max_init_data($initData, $botToken, 3600)) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'подпись initData недействительна'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $validated = 1;

    /* Проверка номера телефона из requestContact():
       HMAC_SHA256("auth_date=…\nphone=7XXXXXXXXXX\nuser_id=…", botToken) */
    if ($phoneAuth && $maxUserId !== null) {
        $phone = preg_replace('/\D+/', '', $contact);
        $authDate = (string) ($phoneAuth['authDate'] ?? '');
        $pHash = (string) ($phoneAuth['hash'] ?? '');
        if ($phone !== '' && $authDate !== '' && $pHash !== '') {
            $dataStr = "auth_date={$authDate}\nphone={$phone}\nuser_id={$maxUserId}";
            $expected = hash_hmac('sha256', $dataStr, $botToken);
            $phoneVerified = hash_equals($expected, $pHash) ? 1 : 0;
        }
    }
}

/* ---------- Сохранение в общую базу: maxapp_requests ---------- */
try {
    db_migrate();
    $id = db_insert('maxapp_requests', [
        'max_user_id' => $maxUserId,
        'max_username' => $maxUsername,
        'max_name' => $maxName,
        'name' => mb_substr($name, 0, 190),
        'contact' => mb_substr($contact, 0, 190),
        'service' => $service !== '' ? mb_substr($service, 0, 190) : null,
        'message' => $message !== '' ? mb_substr($message, 0, 5000) : null,
        'platform' => $platform !== '' ? mb_substr($platform, 0, 32) : null,
        'validated' => $validated,
        'phone_verified' => $phoneVerified,
    ]);
    echo json_encode(['ok' => true, 'id' => $id], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    error_log('maxapp api.php: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'db'], JSON_UNESCAPED_UNICODE);
}
