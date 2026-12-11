# База данных: одна на сайт, мини-приложение и бота

База MySQL одна (`cb43486_devalab`, реквизиты `DB_*` в `config.php`).
Таблицы — отдельные под каждый канал: так проще мигрировать, переносить
и выгружать данные по каналам, не смешивая их.

## Таблицы

| Таблица | Что хранит | Кто пишет |
| --- | --- | --- |
| `site_requests` | Заявки с формы сайта | `request.php` |
| `maxapp_requests` | Заявки из мини-приложения MAX | `maxapp/api.php` |
| `bot_requests` | Обращения через чат-бота MAX: одна строка на открытый диалог | `bot.php` |
| `bot_messages` | Переписка с ботом — история для ИИ-консультанта | `bot.php` |
| `_migrations` | Журнал применённых миграций | `db_migrate()` |

Во всех таблицах заявок есть `status`: `new` → `in_work` → `done`
(или `cancelled`). Изменяйте статус в phpMyAdmin или будущем личном
кабинте.

`maxapp_requests` дополнительно хранит `max_user_id`, `platform`,
`validated` (подпись данных MAX проверена) и `phone_verified`
(номер телефона подтверждён подписью MAX).

## Миграции

Схема описана в `public/db.php` в массиве `DB_MIGRATIONS`:
номер версии → список SQL-команд. `db_migrate()` применяет только те
версии, которых нет в `_migrations`.

Чтобы изменить схему, добавьте новую версию — старые не трогайте:

```php
const DB_MIGRATIONS = [
    1 => [ /* …создание таблиц… */ ],
    2 => [
        "ALTER TABLE site_requests ADD COLUMN source_page VARCHAR(190) NULL",
    ],
];
```

Миграции выполняются автоматически при первой заявке, первом сообщении
бота и при первой загрузке мини-приложения. Перенос на другой хостинг:
перенесите базу целиком — журнал `_migrations` сохранится.

## Доступ к данным из PHP

```php
require_once __DIR__ . '/db.php';   // в папке maxapp/: require_once __DIR__ . '/../db.php';

db_migrate();                        // применить неприменённые миграции

$id = db_insert('site_requests', [   // вставка — только разрешённые таблицы и колонки
    'name' => 'Иван',
    'contact' => '+7 900 000-00-00',
]);

$rows = db()->query("SELECT * FROM site_requests WHERE status = 'new'")->fetchAll();
```

## Потоки данных

```
Сайт (devalab.ru)        ── форма ──► request.php ──────► site_requests
Мини-приложение (MAX)    ── форма ──► maxapp/api.php ───► maxapp_requests
Чат-бот MAX (вебхук)     ── событие ► bot.php ──────────► bot_requests
                                           │                bot_messages
                                           └─ ответ ИИ ◄── llm.php (LLM_* из config.php)
```

## Подключение бота

`bot.php` принимает события MAX (документация: dev.max.ru/docs-api).
Однократная подписка — команда `curl` в `deploy/README-DEPLOY.txt`.
Секрет из `MAX_WEBHOOK_SECRET` проверяется в заголовке
`X-Max-Bot-Api-Secret`; если ключ в config.php пуст, проверка не выполняется.

Исходящие запросы идут к `platform-api2.max.ru` — на хостинге должны быть
доверены сертификаты Минцифры (в документации MAX это обязательное
требование).
