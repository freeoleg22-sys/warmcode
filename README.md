# Тёплый Код — сайт студии

Продающий лендинг веб-студии **«Тёплый Код»** (г. Барнаул): сайты,
мини-приложения MAX и ИИ-чат-боты для клиник, трансфера, гостеприимства
и клининга. *Код, который греет бизнес.*

Проект — три части на одной базе данных:

| Часть | Где | Что делает |
| --- | --- | --- |
| **Сайт** | `devalab.ru` | Лендинг, форма заявки, кнопка мини-приложения MAX |
| **Мини-приложение MAX** | `max.devalab.ru/maxapp/` | Услуги, ИИ-консультант, заявка — внутри мессенджера |
| **Чат-бот MAX** | вебхук `bot.php` | Отвечает клиентам ИИ-консультантом, ведёт переписку в базе |

## Стек

| Слой | Технология |
| --- | --- |
| Фреймворк | **Next.js 16** (App Router, статический экспорт) + **TypeScript 5** |
| UI | **React 19**, shadcn/ui, Radix UI, Framer Motion, Lucide-иконки |
| Стили | **Tailwind CSS 4** — тёплая кремовая тема, светлая/тёмная |
| Сервер | **PHP 8.5** на shared-хостинге: заявки, чат, бот |
| База | **MySQL 8.4** (utf8mb4) — одна на сайт, приложение и бота |
| ИИ | OpenAI-совместимый API (`LLM_*` в `config.php`) |
| Мини-приложение | HTML/CSS/JS + MAX Bridge, без сборки |

## Быстрый старт

```bash
npm install
cp .env.example .env        # заполнить значения (см. doc/environment.md)
npm run dev                 # http://localhost:3000
```

Сборка для хостинга:

```bash
npm run build:static        # → папка out/ — загрузить в public_html
```

## База данных

Одна база, отдельные таблицы под каждый канал: `site_requests`
(сайт), `maxapp_requests` (мини-приложение), `bot_requests` и
`bot_messages` (бот). Схема версионирована миграциями в `db.php`.
Подробности — [doc/database.md](doc/database.md).

## Переменные окружения (.env)

| Переменная | Назначение |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Домен сайта — sitemap, robots, canonical, OG |
| `NEXT_PUBLIC_MAX_BOT_URL` | Диплинк бота MAX для плавающей кнопки |
| `NEXT_PUBLIC_REQUEST_ENDPOINT` | Обработчик формы сайта (`/request.php`) |
| `NEXT_PUBLIC_YANDEX_VERIFICATION` / `NEXT_PUBLIC_GOOGLE_VERIFICATION` | Метатеги верификации вебмастеров |
| `NEXT_PUBLIC_YM_ID` / `NEXT_PUBLIC_GA_ID` | Счётчики Метрики и GA4 |
| `NEXT_PUBLIC_RATING_YANDEX` / `..._GOOGLE` / `..._2GIS` | Рейтинги на первом экране |

Секреты на хостинге — в едином `config.php` (`LLM_*`, `DB_*`,
`MAX_BOT_TOKEN`, `MAX_WEBHOOK_SECRET`): шаблон — `public/config.example.php`.

## Структура

- `src/app/` — лендинг: `page.tsx`, `layout.tsx`, `privacy/`, `sitemap.ts`, `robots.ts`
- `src/components/landing/` — секции, `RatingsStrip`, `MaxFloatButton`, `Analytics`
- `public/` — `config.example.php`, `db.php`, `health.php`, `llm.php`,
  `request.php`, `bot.php`, `logo.png`, `max-logo.svg`
- `maxapp/` — мини-приложение MAX: `index.html`, `styles.css`, `app.js`,
  `chat.php`, `api.php`
- `scripts/build-static.mjs` — статический экспорт для PHP-хостинга
- `deploy/` — `.htaccess` и инструкция по деплою

## Документация

В папке [`doc/`](doc/index.md):

- [Архитектура](doc/architecture.md)
- [База данных: таблицы и миграции](doc/database.md)
- [Мини-приложение MAX](doc/max-miniapp.md)
- [ИИ-консультант: чат в приложении и бот](doc/ai-consultant.md)
- [Переменные окружения и скрипты](doc/environment.md)
- [SEO и аналитика](doc/seo-analytics.md)
- [Развёртывание на PHP-хостинге](doc/deployment.md)

## Скрипты

```bash
npm run dev          # дев-сервер на :3000
npm run build:static # статический экспорт (out/)
npm run lint         # ESLint
npx tsc --noEmit     # проверка типов
```

## Контакты студии

- Телефон: +7 996 708-28-57
- Почта: ole.g.ko.22@yandex.ru
- Адрес: Барнаул, ул. Партизанская, 70, ТОЦ, офис O2
- Сайт: [devalab.ru](https://devalab.ru) · Мини-приложение MAX:
  [max.devalab.ru/maxapp](https://max.devalab.ru/maxapp/)

---

© ИП Колупанов Олег Алексеевич · [freeoleg22-sys/warmcode](https://github.com/freeoleg22-sys/warmcode)
