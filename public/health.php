<?php
/**
 * Проверка настройки сайта: читается ли config.php, заполнены ли ключи,
 * доступна ли база, какие таблицы созданы.
 *
 * Откройте в браузере: https://devalab.ru/health.php
 * Секреты не показываются — только факт, что значение заполнено.
 * После проверки файл можно удалить.
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$out = array(
    'php' => PHP_VERSION,
    'config' => false,
    'filled' => array(),
    'db' => false,
    'tables' => array(),
    'error' => null,
    'error_class' => null,
);

try {
    require_once __DIR__ . '/db.php';

    $config = load_config();
    $out['config'] = is_array($config);

    if (is_array($config)) {
        foreach (array('LLM_API_KEY', 'DB_PASSWORD', 'DB_USER', 'DB_NAME', 'MAX_BOT_TOKEN', 'MAX_WEBHOOK_SECRET') as $key) {
            $out['filled'][$key] = trim((string) ($config[$key] ?? '')) !== '';
        }
    }

    db_migrate();
    $out['db'] = true;
    $out['tables'] = db()->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
} catch (Throwable $e) {
    $out['error'] = $e->getMessage();
    $out['error_class'] = get_class($e);
}

echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
