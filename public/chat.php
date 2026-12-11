<?php
/**
 * ИИ-консультант «Тёплый Код» — PHP-обработчик (сайт и мини-приложение MAX).
 *
 * Контракт:
 *   POST { message: string, history: [{role, content}, ...] }
 *   → 200 { reply: string } | 4xx/5xx { error: string }
 *
 * Настройки читаются из единого config.php в корне сайта
 * (LLM_BASE_URL, LLM_API_KEY, LLM_MODEL, LLM_TEMPERATURE, LLM_HISTORY_LIMIT,
 * ALLOWED_ORIGINS, SYSTEM_PROMPT). Файл ищется в своей папке и выше.
 *
 * Требования: PHP 8.1+, расширение cURL. Кодировка — UTF-8.
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

/* ---------- Единый конфиг: в своей папке, затем выше ---------- */
function load_config(): array
{
    $candidates = [
        __DIR__ . '/config.php',
        __DIR__ . '/../config.php',
        __DIR__ . '/../../config.php',
    ];
    foreach ($candidates as $file) {
        if (is_file($file)) {
            /** @var array $config */
            return require $file;
        }
    }
    throw new RuntimeException('config.php not found');
}

function fail(int $status, string $message): never
{
    http_response_code($status);
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $config = load_config();
} catch (Throwable $e) {
    error_log('chat.php: config.php not found in ' . __DIR__);
    fail(500, 'config.php not found');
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

/* ---------- Только POST ---------- */
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fail(405, 'method not allowed');
}

/* ---------- Читаем и валидируем тело запроса ---------- */
$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body)) {
    fail(400, 'invalid json');
}

$message = $body['message'] ?? null;
if (!is_string($message) || trim($message) === '') {
    fail(400, 'message is required');
}

/* История: только user/assistant со строковым content */
$historyLimit = max(1, (int) ($config['LLM_HISTORY_LIMIT'] ?? 8));
$history = [];
$rawHistory = $body['history'] ?? [];
if (is_array($rawHistory)) {
    foreach ($rawHistory as $m) {
        if (!is_array($m)) {
            continue;
        }
        $role = $m['role'] ?? null;
        $content = $m['content'] ?? null;
        if (($role === 'user' || $role === 'assistant') && is_string($content) && $content !== '') {
            $history[] = ['role' => $role, 'content' => $content];
        }
    }
    $history = array_slice($history, -$historyLimit);
}

/* ---------- Ключ и модель ---------- */
$baseUrl = trim((string) ($config['LLM_BASE_URL'] ?? ''));
$apiKey = trim((string) ($config['LLM_API_KEY'] ?? ''));
$model = trim((string) ($config['LLM_MODEL'] ?? ''));

if ($baseUrl === '' || $apiKey === '') {
    error_log('chat.php: LLM_BASE_URL или LLM_API_KEY не заполнены в config.php');
    fail(500, 'LLM is not configured');
}

$temperature = (float) ($config['LLM_TEMPERATURE'] ?? 0.4);
if ($temperature < 0 || $temperature > 1) {
    $temperature = 0.4;
}

/* ---------- Запрос к OpenAI-совместимому API ---------- */
$payload = [
    'messages' => array_merge(
        [['role' => 'system', 'content' => (string) ($config['SYSTEM_PROMPT'] ?? '')]],
        $history,
        [['role' => 'user', 'content' => $message]]
    ),
    'temperature' => $temperature,
];
if ($model !== '') {
    $payload['model'] = $model;
}

$url = rtrim($baseUrl, '/') . '/chat/completions';

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 60,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey,
        'Accept: application/json',
    ],
    CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
]);
$response = curl_exec($ch);
$curlErr = curl_error($ch);
$status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
curl_close($ch);

if ($response === false) {
    error_log('chat.php: cURL error: ' . $curlErr);
    fail(502, 'provider unreachable');
}

$provider = json_decode($response, true);
$reply = is_array($provider)
    ? ($provider['choices'][0]['message']['content'] ?? null)
    : null;

if (!is_string($reply) || trim($reply) === '') {
    error_log('chat.php: provider status ' . $status . ' body: ' . substr($response, 0, 500));
    fail($status >= 400 ? $status : 502, 'empty reply');
}

echo json_encode(['reply' => trim($reply)], JSON_UNESCAPED_UNICODE);
