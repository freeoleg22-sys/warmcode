<?php
/**
 * ИИ-консультант «Тёплый Код» — PHP-обработчик для shared-хостинга.
 *
 * Замена Next.js-роута /api/chat: тот же контракт,
 *   POST { message: string, history: [{role, content}, ...] }
 *   → 200 { reply: string } | 4xx/5xx { error: string }
 *
 * Настройки читаются из config.php рядом с этим файлом.
 * Создайте его из config.example.php и заполните ключи.
 *
 * Требования: PHP 8.1+, расширение cURL. Кодировка — UTF-8.
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    http_response_code(500);
    echo json_encode(['error' => 'config.php not found'], JSON_UNESCAPED_UNICODE);
    exit;
}
/** @var array{baseUrl:string,apiKey:string,apiPath:string,model:?string,temperature:float,historyLimit:int,allowedOrigin:?string,systemPrompt:string} $config */
$config = require $configFile;

/* --- CORS: домен сайта задаётся в config.php --- */
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($config['allowedOrigin'] !== null && $origin !== '') {
    header('Access-Control-Allow-Origin: ' . $config['allowedOrigin']);
    header('Vary: Origin');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
    http_response_code(204);
    exit;
}

/* --- Только POST --- */
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'method not allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

/* --- Читаем и валидируем тело запроса --- */
$raw = file_get_contents('php://input');
$body = json_decode($raw ?: '', true);
if (!is_array($body)) {
    http_response_code(400);
    echo json_encode(['error' => 'invalid json'], JSON_UNESCAPED_UNICODE);
    exit;
}

$message = $body['message'] ?? null;
if (!is_string($message) || trim($message) === '') {
    http_response_code(400);
    echo json_encode(['error' => 'message is required'], JSON_UNESCAPED_UNICODE);
    exit;
}

/* История: только user/assistant со строковым content, обрезаем до historyLimit */
$history = [];
$rawHistory = $body['history'] ?? [];
if (is_array($rawHistory)) {
    foreach ($rawHistory as $m) {
        if (!is_array($m)) continue;
        $role = $m['role'] ?? null;
        $content = $m['content'] ?? null;
        if (($role === 'user' || $role === 'assistant') && is_string($content) && $content !== '') {
            $history[] = ['role' => $role, 'content' => $content];
        }
    }
    $history = array_slice($history, -$config['historyLimit']);
}

/* --- Собираем запрос к API провайдера (OpenAI-совместимый) --- */
$payload = [
    'messages' => array_merge(
        [['role' => 'system', 'content' => $config['systemPrompt']]],
        $history,
        [['role' => 'user', 'content' => $message]]
    ),
    'temperature' => $config['temperature'],
];
if ($config['model'] !== null && $config['model'] !== '') {
    $payload['model'] = $config['model'];
}

$url = rtrim($config['baseUrl'], '/') . '/' . ltrim($config['apiPath'], '/');

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 60,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $config['apiKey'],
        'Accept: application/json',
    ],
    CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
]);
$response = curl_exec($ch);
$curlErr = curl_error($ch);
$status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
curl_close($ch);

if ($response === false) {
    http_response_code(502);
    error_log('chat.php cURL error: ' . $curlErr);
    echo json_encode(['error' => 'provider unreachable'], JSON_UNESCAPED_UNICODE);
    exit;
}

/* --- Разбираем ответ провайдера --- */
$provider = json_decode($response, true);
$reply = is_array($provider)
    ? ($provider['choices'][0]['message']['content'] ?? null)
    : null;

if (!is_string($reply) || trim($reply) === '') {
    http_response_code($status >= 400 ? $status : 502);
    error_log('chat.php: provider status ' . $status . ' body: ' . substr($response, 0, 500));
    echo json_encode(['error' => 'empty reply'], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode(['reply' => trim($reply)], JSON_UNESCAPED_UNICODE);
