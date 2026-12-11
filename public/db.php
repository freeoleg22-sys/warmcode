<?php
/**
 * Подключение к MySQL — PDO, utf8mb4.
 *
 * Реквизиты берутся из единого config.php в корне сайта
 * (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_CHARSET).
 * Файл ищется в своей папке и выше — поэтому этот код работает
 * и в корне сайта, и в папке maxapp/.
 *
 * Использование:
 *
 *   require __DIR__ . '/db.php';
 *   $stmt = db()->prepare('SELECT * FROM requests WHERE status = ?');
 *   $stmt->execute(['new']);
 *   $rows = $stmt->fetchAll();
 */

declare(strict_types=1);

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

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $config = load_config();

    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        $config['DB_HOST'] ?? 'localhost',
        (int) ($config['DB_PORT'] ?? 3306),
        $config['DB_NAME'] ?? '',
        $config['DB_CHARSET'] ?? 'utf8mb4'
    );

    $pdo = new PDO($dsn, $config['DB_USER'] ?? '', $config['DB_PASSWORD'] ?? '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}
