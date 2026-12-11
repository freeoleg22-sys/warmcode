# Документация проекта «Тёплый Код»

Продающий лендинг веб-студии «Тёплый Код» (г. Барнаул) со встроенным
ИИ-консультантом. Код, который греет бизнес.

## Состав документации

| Документ | О чём |
| --- | --- |
| [architecture.md](architecture.md) | Архитектура, стек, два режима развёртывания, структура каталогов |
| [ai-consultant.md](ai-consultant.md) | ИИ-консультант: API `/api/chat` и `chat.php`, промпт, история диалога |
| [environment.md](environment.md) | Переменные окружения, скрипты, база данных |
| [seo-analytics.md](seo-analytics.md) | Метрика, GA4, 2GIS, верификация, рейтинги, отзывы |
| [deployment.md](deployment.md) | Развёртывание: PHP-хостинг (основной), VPS, Vercel, Docker |
| [max-miniapp.md](max-miniapp.md) | Мини-приложение MAX: Bridge API, заявки в MySQL, деплой поддомена |

## Краткая справка

- **Назначение** — сайт студии: услуги, работы, тарифы, заявки + плавающий
  ИИ-чат (Node `/api/chat` или PHP `/chat.php`), рейтинги на первом
  экране, секция SEO.
- **Стек** — Next.js 16 (App Router), TypeScript 5, Tailwind CSS 4,
  shadcn/ui, Framer Motion, Prisma + SQLite.
- **Хостинг** — shared-хостинг с PHP 8.5 и MySQL 8.4 (статика + chat.php)
  либо VPS/Vercel с Node.js.
- **Пакетный менеджер** — npm (Bun опционален).
- **Локальный запуск** — `npm install`, `cp .env.example .env`,
  `npx prisma generate`, `npx prisma db push`, `npm run dev` →
  http://localhost:3000.
- **Сборка для хостинга** — `npm run build:static` → загружать `out/`.

## Где что искать

```
src/
├── app/
│   ├── page.tsx            # лендинг: сборка всех секций
│   ├── privacy/page.tsx    # политика конфиденциальности (152-ФЗ)
│   ├── sitemap.ts, robots.ts # SEO-файлы (генерация при сборке)
│   ├── layout.tsx          # шрифты, метаданные, верификация, Analytics
│   ├── globals.css         # тёплая тема (кремовая/тёмная), токены Tailwind
│   └── api/
│       ├── chat/route.ts   # ИИ-консультант (Node-режим)
│       └── route.ts        # служебный health-check (GET)
├── components/
│   ├── landing/            # секции лендинга, RatingsStrip, Analytics
│   │   ├── BotWidget.tsx   # плавающий чат (Node /api/chat или PHP /chat.php)
│   │   └── anim/           # анимации: Marquee, Magnetic, GlowCard, WordReveal…
│   └── ui/                 # компоненты shadcn/ui
├── hooks/                  # use-toast, use-mobile
└── lib/
    ├── ai.ts               # клиент ИИ (Node): подключение из .env
    ├── db.ts               # singleton PrismaClient
    └── utils.ts            # cn() и хелперы
public/
├── chat.php                # ИИ-чат для PHP-хостинга
└── config.example.php      # шаблон конфига (config.php не коммитится)
deploy/
└── .htaccess               # Apache: UTF-8, кэш, защита config.php
scripts/
└── build-static.mjs        # сборка статики для PHP-хостинга (out/)
```

## Контакты студии

- Телефон: +7 996 708-28-57
- Почта: ole.g.ko.22@yandex.ru
- Адрес: Барнаул, ул. Партизанская, 70, ТОЦ, офис O2
