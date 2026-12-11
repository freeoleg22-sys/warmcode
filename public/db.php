<?php
/**
 * ЕДИНАЯ БАЗА ДАННЫХ сайта, мини-приложения MAX и чат-бота MAX.
 *
 * База одна (реквизиты DB_* в config.php), таблицы — отдельные под каждый
 * канал. Так проще мигрировать, переносить и выгружать данные по каналам.
 *
 *   site_requests    — заявки с формы сайта        (request.php)
 *   maxapp_requests  — заявки из мини-приложения   (maxapp/api.php)
 *   bot_requests     — обращения через бота MAX    (bot.php)
 *   bot_messages     — переписка с ботом (история для ИИ)
 *   _migrations      — журнал применённых миграций
 *
 * Изменения схемы вносятся новой миграцией в DB_MIGRATIONS:
 * добавьте следующий номер с SQL-командами — db_migrate() применит
 * только то, что ещё не применено.
 *
 * Файл ищет config.php в своей папке и выше, поэтому работает
 * и в корне сайта, и в папке maxapp/.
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

/* ---------- Миграции: номер => список SQL-команд ---------- */
const DB_MIGRATIONS = [
    1 => [
        /* Заявки с формы сайта */
        "CREATE TABLE IF NOT EXISTS site_requests (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            status VARCHAR(16) NOT NULL DEFAULT 'new' COMMENT 'new | in_work | done | cancelled',
            name VARCHAR(190) NOT NULL,
            contact VARCHAR(190) NOT NULL,
            service VARCHAR(190) NULL,
            message TEXT NULL,
            KEY idx_status (status)
        ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",

        /* Заявки из мини-приложения MAX */
        "CREATE TABLE IF NOT EXISTS maxapp_requests (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            status VARCHAR(16) NOT NULL DEFAULT 'new' COMMENT 'new | in_work | done | cancelled',
            max_user_id BIGINT NULL,
            max_username VARCHAR(64) NULL,
            max_name VARCHAR(190) NULL,
            name VARCHAR(190) NOT NULL,
            contact VARCHAR(190) NOT NULL,
            service VARCHAR(190) NULL,
            message TEXT NULL,
            platform VARCHAR(32) NULL,
            validated TINYINT(1) NOT NULL DEFAULT 0,
            phone_verified TINYINT(1) NOT NULL DEFAULT 0,
            KEY idx_status (status),
            KEY idx_max_user (max_user_id)
        ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",

        /* Обращения через чат-бота MAX: одна строка на диалог */
        "CREATE TABLE IF NOT EXISTS bot_requests (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            status VARCHAR(16) NOT NULL DEFAULT 'new' COMMENT 'new | in_work | done | cancelled',
            max_user_id BIGINT NOT NULL,
            max_username VARCHAR(64) NULL,
            name VARCHAR(190) NULL,
            message TEXT NULL,
            messages_count INT UNSIGNED NOT NULL DEFAULT 1,
            KEY idx_status (status),
            KEY idx_max_user_status (max_user_id, status)
        ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",

        /* Переписка с ботом — история для ИИ-консультанта */
        "CREATE TABLE IF NOT EXISTS bot_messages (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            max_user_id BIGINT NOT NULL,
            role VARCHAR(16) NOT NULL COMMENT 'user | assistant',
            content TEXT NOT NULL,
            KEY idx_max_user (max_user_id, id)
        ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",
    ],
];

function db_migrate(): void
{
    $pdo = db();

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS _migrations (
            version INT UNSIGNED PRIMARY KEY,
            applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    ");

    $applied = $pdo->query('SELECT version FROM _migrations')->fetchAll(PDO::FETCH_COLUMN);
    $applied = array_map('intval', $applied);

    /* Константу нельзя передавать по ссылке — работаем с копией */
    $migrations = DB_MIGRATIONS;
    ksort($migrations);

    foreach ($migrations as $version => $statements) {
        if (in_array($version, $applied, true)) {
            continue;
        }
        /* MySQL выполняет DDL (CREATE/ALTER/DROP) с неявным COMMIT:
           после первого же CREATE TABLE транзакции уже нет, и
           commit()/rollBack() бросают «There is no active transaction»,
           маскируя настоящую ошибку. Поэтому DDL в транзакцию не
           оборачиваем. Версия записывается только после успешного
           выполнения всех команд миграции; сами команды должны быть
           идемпотентными (CREATE TABLE IF NOT EXISTS), чтобы повторный
           запуск после сбоя был безопасен. */
        foreach ($statements as $sql) {
            $pdo->exec($sql);
        }
        $stmt = $pdo->prepare('INSERT INTO _migrations (version) VALUES (?)');
        $stmt->execute([$version]);
    }
}

/* ---------- Вставка строк: только перечисленные таблицы и колонки ---------- */
const DB_TABLES = [
    'site_requests'   => ['status', 'name', 'contact', 'service', 'message'],
    'maxapp_requests' => ['status', 'max_user_id', 'max_username', 'max_name', 'name', 'contact',
                          'service', 'message', 'platform', 'validated', 'phone_verified'],
    'bot_requests'    => ['status', 'max_user_id', 'max_username', 'name', 'message', 'messages_count'],
    'bot_messages'    => ['max_user_id', 'role', 'content'],
];

function db_insert(string $table, array $data): int
{
    if (!isset(DB_TABLES[$table])) {
        throw new InvalidArgumentException('Unknown table: ' . $table);
    }

    $row = [];
    foreach (DB_TABLES[$table] as $column) {
        if (array_key_exists($column, $data)) {
            $row[$column] = $data[$column];
        }
    }
    if ($row === []) {
        throw new InvalidArgumentException('No allowed columns for ' . $table);
    }

    $columns = array_keys($row);
    $placeholders = array_map(static fn($c) => ':' . $c, $columns);

    $sql = sprintf(
        'INSERT INTO %s (%s) VALUES (%s)',
        $table,
        implode(', ', $columns),
        implode(', ', $placeholders)
    );

    db()->prepare($sql)->execute($row);

    return (int) db()->lastInsertId();
}
