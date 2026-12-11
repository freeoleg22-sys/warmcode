<?php
/**
 * Подключение к MySQL (Timeweb) из config.php — PDO, utf8mb4.
 *
 * Использование в любом PHP-скрипте сайта (мини-CRM, формы, рассылки):
 *
 *   require __DIR__ . '/db.php';
 *   $stmt = db()->prepare('SELECT * FROM requests WHERE status = ?');
 *   $stmt->execute(['new']);
 *   $rows = $stmt->fetchAll();
 *
 * Реквизиты берутся из config.php (ключ 'db') — там же, где ключи ИИ.
 * Таблицы создаются в phpMyAdmin панели Timeweb; кодировка utf8mb4.
 */

declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $configFile = __DIR__ . '/config.php';
    if (!is_file($configFile)) {
        throw new RuntimeException('config.php not found: скопируйте config.example.php и заполните реквизиты БД');
    }
    /** @var array{db: array{host:string,port:int,name:string,user:string,password:string,charset:string}} $config */
    $config = require $configFile;
    $d = $config['db'];

    $dsn = "mysql:host={$d['host']};port={$d['port']};dbname={$d['name']};charset={$d['charset']}";

    $pdo = new PDO($dsn, $d['user'], $d['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}
