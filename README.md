# Тёплый Код — сайт студии 🔥

Продающий лендинг веб-студии **«Тёплый Код»** (г. Барнаул): сайты,
мини-приложения MAX и ИИ-чат-боты для клиник, трансфера, гостеприимства
и клининга. *Код, который греет бизнес.*

На лендинге: плавающий **ИИ-консультант**, демо **мини-приложения MAX**,
рассказ про **мини-CRM и единую базу клиентов** (тариф «Бизнес»),
**рейтинги Яндекс / Google / 2GIS** на первом экране и секция
**«SEO и аналитика»** — сайт продвигает сам себя (Метрика, GA4,
2GIS, верификация вебмастеров, отзывы).

## Два режима размещения

| Режим | Хостинг | Чат-бот | Сборка |
| --- | --- | --- | --- |
| **Статика + PHP** (основной) | shared-хостинг: PHP 8.5, MySQL 8.4, до 15 сайтов и безлимитные базы на аккаунте | `chat.php` (ключи в `config.php`) | `npm run build:static` → папка `out/` |
| **Node** | VPS или Vercel | `POST /api/chat` (Next.js) | `npm run build` |

Один и тот же код: режим задаётся `NEXT_PUBLIC_CHAT_ENDPOINT` в `.env`
при сборке. Подробности — [doc/deployment.md](doc/deployment.md).

## Стек

| Слой | Технология |
| --- | --- |
| Фреймворк | **Next.js 16** (App Router) + **TypeScript 5** |
| UI | **React 19**, shadcn/ui (New York), Radix UI, Lucide-иконки |
| Стили | **Tailwind CSS 4** — тёплая кремовая тема, светлая/тёмная |
| Анимации | **Framer Motion** + CSS-анимации (Marquee, Magnetic, GlowCard…) |
| Хостинг | статика + **PHP 8.5** (`chat.php`) или Node.js |
| БД | **Prisma 6** + SQLite (Node-режим); базы клиентов заказчиков — MySQL 8.4 на хостинге |
| ИИ | `z-ai-web-dev-sdk` (Node) / cURL в `chat.php` (PHP) |

## Быстрый старт

```bash
npm install                 # или bun install
cp .env.example .env        # заполните значения (см. doc/environment.md)
npx prisma generate && npx prisma db push
npm run dev                 # http://localhost:3000
```

Продакшен:

```bash
# PHP-хостинг (основной): статический экспорт
npm run build:static        # → папка out/, загрузить на хостинг + config.php

# Node (VPS/Vercel)
npm run build && npm run start
```

## Переменные окружения (.env)

| Переменная | Назначение |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Домен сайта — sitemap, robots, canonical, OG |
| `NEXT_PUBLIC_YANDEX_VERIFICATION` / `NEXT_PUBLIC_GOOGLE_VERIFICATION` / `NEXT_PUBLIC_2GIS_VERIFICATION` | Метатеги верификации вебмастеров |
| `NEXT_PUBLIC_YM_ID` / `NEXT_PUBLIC_GA_ID` | Счётчики Яндекс.Метрики и GA4 (пусто — не подключаются) |
| `NEXT_PUBLIC_RATING_YANDEX` / `..._GOOGLE` / `..._2GIS` + `REVIEWS_*` + `PROFILE_*_URL` | Рейтинги на первом экране (пусто — бейдж скрыт) |
| `NEXT_PUBLIC_CHAT_ENDPOINT` | `/api/chat` (Node) или `/chat.php` (PHP-хостинг) |
| `DATABASE_URL` | SQLite Prisma (Node-режим) |
| `ZAI_BASE_URL`, `ZAI_API_KEY` | Подключение к ИИ-провайдеру (Node; в PHP — `config.php`) |
| `AI_CONSULTANT_MODEL` / `_TEMPERATURE` / `_HISTORY_LIMIT` | Поведение ИИ-консультанта |

Полное описание — [doc/environment.md](doc/environment.md), SEO-настройка —
[doc/seo-analytics.md](doc/seo-analytics.md).

## Структура

- `src/app/page.tsx` — лендинг: Header, Hero (+ рейтинги), Services,
  Works, MaxSection, Industries, **SeoSection**, Process, Pricing,
  Reviews, Faq, ContactSection (+ согласие 152-ФЗ), Footer
- `src/app/privacy/page.tsx` — политика конфиденциальности
- `src/app/api/chat/route.ts` — API ИИ-консультанта (Node-режим)
- `public/chat.php` + `config.example.php` — ИИ-чат для PHP-хостинга
- `deploy/.htaccess` — UTF-8, кэш, защита config.php (Apache)
- `scripts/build-static.mjs` — сборка статики (`npm run build:static`)
- `src/components/landing/*` — секции лендинга, `anim/*` — анимации
- `prisma/schema.prisma` — схема БД

## Документация

Подробные руководства — в папке [`doc/`](doc/index.md):

- [Архитектура и структура проекта](doc/architecture.md)
- [ИИ-консультант: API, промпт, настройка](doc/ai-consultant.md)
- [Переменные окружения и скрипты](doc/environment.md)
- [SEO и аналитика: Метрика, GA4, 2GIS, верификация, рейтинги](doc/seo-analytics.md)
- [Развёртывание: PHP-хостинг, VPS, Vercel, Docker](doc/deployment.md)

## Скрипты

```bash
npm run dev          # дев-сервер на :3000
npm run build        # прод-сборка Node (standalone)
npm run build:static # статический экспорт для PHP-хостинга (out/)
npm run lint         # ESLint
npm run db:push      # применить схему Prisma к SQLite
```

## Почему shared-хостинг, а не VPS на каждого клиента

Один аккаунт хостинга вмещает **до 15 клиентских сайтов**, на нём
создаются **неограниченные MySQL-базы** (расписания, заявки,
пользователи мини-CRM), есть **бесплатная почта для доменов** и
**бесплатные домены третьего уровня**. Это выгоднее, чем арендовать
VPS ~500 ₽/мес под каждого заказчика, и проще в сопровождении —
лендинг студии размещается там же и доказывает работоспособность.

## Мини-приложение MAX

Отдельное SPA для мессенджера MAX — код в папке [`maxapp/`](maxapp/),
деплой в корень поддомена `max.devalab.ru` (архив `max-deploy.zip`):

- MAX Bridge: приветствие с именем и фото пользователя, кнопка
  «Поделиться номером из MAX», гаптика, защита формы при закрытии;
- вкладки Услуги / Заявка / Контакты, тёплая тема лендинга;
- заявки проходят серверную проверку подписи `initData` (HMAC-SHA256)
  и сохраняются в таблицу `max_requests` MySQL — первая часть мини-CRM;
- вне MAX работает в деградированном режиме (ручное заполнение).

Подробности — [doc/max-miniapp.md](doc/max-miniapp.md).

## Контакты студии

- Телефон: +7 996 708-28-57
- Почта: ole.g.ko.22@yandex.ru
- Адрес: Барнаул, ул. Партизанская, 70, ТОЦ, офис O2
- Сайт: [devalab.ru](https://devalab.ru) · Мини-приложение MAX: [max.devalab.ru](https://max.devalab.ru)

---

© ИП Колупанов Олег Алексеевич · [freeoleg22-sys/warmcode](https://github.com/freeoleg22-sys/warmcode)
