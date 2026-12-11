<?php
/**
 * Заявка с формы сайта → таблица site_requests (общая база).
 *
 * POST /request.php  { name, contact, service, message, company }
 *   → 200 {ok: true, id}
 *   → 4xx {ok: false, error}
 *
 * company — скрытое поле-ловушка от спам-ботов: должно быть пустым.
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

require_once __DIR__ . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method not allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'invalid json'], JSON_UNESCAPED_UNICODE);
    exit;
}

/* Ловушка для ботов */
if (trim((string) ($body['company'] ?? '')) !== '') {
    /* Делаем вид, что заявка принята */
    echo json_encode(['ok' => true, 'id' => 0], JSON_UNESCAPED_UNICODE);
    exit;
}

$name = trim((string) ($body['name'] ?? ''));
$contact = trim((string) ($body['contact'] ?? ''));
$service = trim((string) ($body['service'] ?? ''));
$message = trim((string) ($body['message'] ?? ''));

if ($name === '' || $contact === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'name и contact обязательны'], JSON_UNESCAPED_UNICODE);
    exit;
}
if (mb_strlen($name) > 190 || mb_strlen($contact) > 190) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'слишком длинные значения'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    db_migrate();
    $id = db_insert('site_requests', [
        'name' => $name,
        'contact' => $contact,
        'service' => $service !== '' ? mb_substr($service, 0, 190) : null,
        'message' => $message !== '' ? mb_substr($message, 0, 5000) : null,
    ]);
    echo json_encode(['ok' => true, 'id' => $id], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    error_log('request.php: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'db'], JSON_UNESCAPED_UNICODE);
}
