# Переменные окружения и скрипты

## Настройка

```bash
cp .env.example .env   # затем заполните значения
```

`.env` не коммитится (в `.gitignore`), в репозитории лежит только
шаблон `.env.example`.

Все `NEXT_PUBLIC_*`-переменные **встраиваются в статику при сборке** —
после их изменения пересоберите сайт (`npm run build` / `npm run build:static`).
Секреты (`ZAI_*`, `config.php`) используются только на сервере.

## Сайт и SEO

| Переменная | Описание |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Публичный адрес сайта — попадает в sitemap.xml, robots.txt, canonical и OG-метатеги |
| `NEXT_PUBLIC_YANDEX_VERIFICATION` | Значение метатега подтверждения Яндекс.Вебмастера |
| `NEXT_PUBLIC_GOOGLE_VERIFICATION` | Значение метатега Google Search Console |
| `NEXT_PUBLIC_2GIS_VERIFICATION` | Метатег подтверждения 2GIS (если требуется) |
| `NEXT_PUBLIC_YM_ID` | Номер счётчика Яндекс.Метрики (только цифры) |
| `NEXT_PUBLIC_GA_ID` | Идентификатор потока GA4, формат `G-XXXXXXXXXX` |

## Рейтинги на первом экране

Бейджи с логотипами площадок в Hero (`RatingsStrip.tsx`): Яндекс Карты,
Google, 2GIS — 5 звёзд + цифра рейтинга + «Рейтинг в Яндексе/Google/2ГИС».
Пустое значение — бейдж скрыт (не публикуем выдуманные цифры):

| Переменная | Пример |
| --- | --- |
| `NEXT_PUBLIC_RATING_YANDEX` | `5` |
| `NEXT_PUBLIC_PROFILE_YANDEX_URL` | `https://yandex.ru/maps/org/...` |
| `NEXT_PUBLIC_RATING_GOOGLE` / `NEXT_PUBLIC_PROFILE_GOOGLE_URL` | `5` / `https://g.page/r/...` |
| `NEXT_PUBLIC_RATING_2GIS` / `NEXT_PUBLIC_PROFILE_2GIS_URL` | `5` / `https://2gis.ru/...` |

## Мини-приложение MAX

| Переменная | По умолчанию | Описание |
| --- | --- | --- |
| `NEXT_PUBLIC_MAX_APP_URL` | `https://max.devalab.ru` | Куда ведёт плавающая кнопка MAX (появляется после прокрутки) |

## Чат-консультант

| Переменная | Описание |
| --- | --- |
| `NEXT_PUBLIC_REQUEST_ENDPOINT` | Куда форма сайта отправляет заявку: `/request.php` (PHP-хостинг, общая база). Если недоступен — заявка уходит через почтовую программу |
| `ZAI_BASE_URL` | Адрес API ИИ-провайдера. Пусто — SDK берёт подключение из `.z-ai-config` |
| `ZAI_API_KEY` | Ключ доступа к API |
| `ZAI_CHAT_ID` / `ZAI_USER_ID` / `ZAI_TOKEN` | Опциональные служебные заголовки провайдера |
| `AI_CONSULTANT_MODEL` | Модель ответов (пусто — модель по умолчанию) |
| `AI_CONSULTANT_TEMPERATURE` | Творческая свобода 0–1 (по умолчанию `0.4`) |
| `AI_CONSULTANT_HISTORY_LIMIT` | Сколько последних сообщений помнить (по умолчанию `8`) |

`ZAI_*` и `AI_CONSULTANT_*` работают только в Node-режиме.

### Единый config.php (PHP-хостинг)

На хостинге все секреты — в одном файле `config.php` в корне сайта
(шаблон — `public/config.example.php`). Его читают `chat.php`, `db.php`
и файлы мини-приложения в папке `maxapp/`.

| Переменная | Назначение |
| --- | --- |
| `LLM_BASE_URL` | Адрес OpenAI-совместимого API (к нему добавляется `/chat/completions`) |
| `LLM_API_KEY` | Ключ доступа к API |
| `LLM_MODEL` | Модель ответов |
| `LLM_TEMPERATURE` | Творческая свобода ответа, 0–1 |
| `LLM_HISTORY_LIMIT` | Сколько последних сообщений помнить |
| `SYSTEM_PROMPT` | Системный промпт консультанта |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_CHARSET` | Реквизиты MySQL (Timeweb: `localhost`, база `cb43486_devalab`, utf8mb4) |
| `MAX_BOT_TOKEN` | Токен чат-бота MAX: проверка подписи initData и отправка ответов бота |
| `MAX_APP_URL` | Адрес мини-приложения — кнопка в приветствии бота |
| `MAX_WEBHOOK_SECRET` | Секрет вебхука бота (заголовок `X-Max-Bot-Api-Secret`); пусто — проверка не выполняется |
| `ALLOWED_ORIGINS` | Домены, с которых можно обращаться к `chat.php` и `api.php` |

## База данных

| Переменная | По умолчанию | Описание |
| --- | --- | --- |
| `DATABASE_URL` | `file:./db/custom.db` | SQLite Prisma (Node-режим). Модели `User`/`Post` — точка входа под будущие фичи |

Клиентский мини-CRM заказчиков на shared-хостинге будет использовать
MySQL 8.4 (utf8mb4) — базы создаются в панели хостинга, лимитов нет.

## Скрипты (npm / bun)

| Команда | Что делает |
| --- | --- |
| `npm install` / `bun install` | Установка зависимостей |
| `npm run dev` / `bun run dev` | Дев-сервер на http://localhost:3000 |
| `npm run build` | Прод-сборка Node-режима (standalone) |
| `npm run build:static` | Статический экспорт для PHP-хостинга → `out/` (+ `deploy/` копируется) |
| `npm run start` | Запуск standalone-сервера (`bun`; с npm — `node .next/standalone/server.js`) |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Проверка типов |
| `npm run db:push` | Применить схему Prisma к SQLite |
| `npm run db:generate` / `db:migrate` / `db:reset` | Генерация клиента, миграции, сброс |

## Логи

Отдельных файлов логов скрипты не создают — вывод идёт в консоль;
при необходимости перенаправьте его (`npm run dev > dev.log 2>&1`).
Все `*.log` в корне проекта — в `.gitignore`.
