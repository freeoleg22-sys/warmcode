<?php
/**
 * Общий запрос к ИИ (OpenAI-совместимый API).
 *
 * Используется чатом на сайте (chat.php), чатом в мини-приложении
 * (maxapp/chat.php) и ботом MAX (bot.php) — с одними ключами из config.php:
 * LLM_BASE_URL, LLM_API_KEY, LLM_MODEL, LLM_TEMPERATURE, SYSTEM_PROMPT.
 *
 * throw RuntimeException при ошибке.
 */

declare(strict_types=1);

if (!function_exists('load_config')) {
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
}

/**
 * @param array<int, array{role: string, content: string}> $history
 */
function llm_reply(array $config, string $message, array $history, int $timeout = 45): string
{
    $baseUrl = trim((string) ($config['LLM_BASE_URL'] ?? ''));
    $apiKey = trim((string) ($config['LLM_API_KEY'] ?? ''));
    $model = trim((string) ($config['LLM_MODEL'] ?? ''));

    if ($baseUrl === '' || $apiKey === '') {
        throw new RuntimeException('LLM is not configured');
    }

    $temperature = (float) ($config['LLM_TEMPERATURE'] ?? 0.4);
    if ($temperature < 0 || $temperature > 1) {
        $temperature = 0.4;
    }

    $payload = [
        'messages' => array_merge(
            [['role' => 'system', 'content' => (string) ($config['SYSTEM_PROMPT'] ?? '')]],
            array_values($history),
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
        CURLOPT_TIMEOUT => $timeout,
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
        throw new RuntimeException('LLM unreachable: ' . $curlErr);
    }

    $provider = json_decode($response, true);
    $reply = is_array($provider)
        ? ($provider['choices'][0]['message']['content'] ?? null)
        : null;

    if (!is_string($reply) || trim($reply) === '') {
        throw new RuntimeException('LLM empty reply, status ' . $status);
    }

    return trim($reply);
}
