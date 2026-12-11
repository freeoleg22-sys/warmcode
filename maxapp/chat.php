<?php
/**
 * ИИ-консультант мини-приложения MAX «Тёплый Код».
 *
 * Контракт:
 *   POST { message: string, history: [{role, content}, ...] }
 *   → 200 { reply: string } | 4xx/5xx { error: string }
 *
 * Модель, ключ и промпт — из единого config.php в корне сайта
 * (LLM_BASE_URL, LLM_API_KEY, LLM_MODEL, LLM_TEMPERATURE, LLM_HISTORY_LIMIT,
 * SYSTEM_PROMPT). Запрос к модели делает общий модуль llm.php.
 *
 * Требования: PHP 8.1+, расширение cURL. Кодировка — UTF-8.
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

/* ---------- Общие модули: в своей папке или на уровень выше ---------- */
$rootDir = is_file(__DIR__ . '/llm.php') ? __DIR__ : __DIR__ . '/..';
require_once $rootDir . '/llm.php';

function chat_fail(int $status, string $message): never
{
    http_response_code($status);
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $config = load_config();
} catch (Throwable $e) {
    error_log('maxapp/chat.php: config.php not found');
    chat_fail(500, 'config.php not found');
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
    chat_fail(405, 'method not allowed');
}

/* ---------- Тело запроса ---------- */
$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body)) {
    chat_fail(400, 'invalid json');
}

$message = $body['message'] ?? null;
if (!is_string($message) || trim($message) === '') {
    chat_fail(400, 'message is required');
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

/* ---------- Ответ модели ---------- */
try {
    $reply = llm_reply($config, $message, $history, 45);
    echo json_encode(['reply' => $reply], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    error_log('maxapp/chat.php: ' . $e->getMessage());
    $notConfigured = trim((string) ($config['LLM_API_KEY'] ?? '')) === '';
    chat_fail($notConfigured ? 500 : 502, $notConfigured ? 'LLM is not configured' : 'provider error');
}
