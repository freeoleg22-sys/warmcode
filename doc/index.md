# Документация проекта «Тёплый Код»

Сайт веб-студии «Тёплый Код» (г. Барнаул), мини-приложение MAX и
чат-бот MAX на одной базе данных. Код, который греет бизнес.

## Состав документации

| Документ | О чём |
| --- | --- |
| [architecture.md](architecture.md) | Архитектура, стек, потоки данных, структура каталогов |
| [database.md](database.md) | Одна база данных: таблицы по каналам, миграции, подключение бота |
| [max-miniapp.md](max-miniapp.md) | Мини-приложение MAX: интерфейс, Bridge API, деплой |
| [ai-consultant.md](ai-consultant.md) | ИИ-консультант: чат в мини-приложении и чат-бот MAX |
| [environment.md](environment.md) | Переменные окружения, единый config.php, скрипты |
| [seo-analytics.md](seo-analytics.md) | Метрика, GA4, 2GIS, верификация, рейтинги, отзывы |
| [deployment.md](deployment.md) | Развёртывание: PHP-хостинг (основной), VPS, Vercel, Docker |

## Краткая справка

- **Состав** — сайт (`devalab.ru`), мини-приложение MAX
  (`max.devalab.ru/maxapp/`) и чат-бот MAX.
- **Стек** — Next.js 16 (статический экспорт), TypeScript 5, Tailwind CSS 4,
  shadcn/ui, Framer Motion; на хостинге — PHP 8.5 и MySQL 8.4.
- **База** — одна, таблицы отдельные: `site_requests`, `maxapp_requests`,
  `bot_requests`, `bot_messages`.
- **ИИ-консультант** — в мини-приложении (вкладка «ИИ») и в чат-боте MAX.
- **Запуск** — `npm install`, `cp .env.example .env`, `npm run dev` →
  http://localhost:3000.
- **Сборка для хостинга** — `npm run build:static` → загружать `out/`.

## Где что искать

```
src/
├── app/                     # лендинг: page.tsx, layout.tsx, privacy/, sitemap.ts
└── components/landing/      # секции, RatingsStrip, MaxFloatButton, Analytics
public/
├── config.example.php       # шаблон единого конфига (config.php не коммитится)
├── db.php                   # база: подключение, миграции, вставка
├── health.php               # проверка настройки: конфиг, база, таблицы
├── llm.php                  # общий запрос к модели
├── request.php              # заявка с сайта  → site_requests
├── bot.php                  # вебхук бота MAX → bot_requests, bot_messages
└── max-logo.svg             # официальный логотип MAX
maxapp/
├── index.html, styles.css, app.js   # мини-приложение
├── chat.php                          # ИИ-консультант в приложении
└── api.php                           # заявки → maxapp_requests
deploy/
└── .htaccess, README-DEPLOY.txt     # настройки Apache и инструкция
scripts/
└── build-static.mjs                  # статический экспорт (out/)
```

## Контакты студии

- Телефон: +7 996 708-28-57
- Почта: ole.g.ko.22@yandex.ru
- Адрес: Барнаул, ул. Партизанская, 70, ТОЦ, офис O2
