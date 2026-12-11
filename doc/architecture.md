# Архитектура проекта

## Общая схема

```
Браузер
  │
  ├── Лендинг (server components, src/app/page.tsx)
  │     └── Секции: Hero (+ RatingsStrip) → Marquee → Pain → Services →
  │         Works → MaxSection → Industries → SeoSection → Process →
  │         Pricing → Reviews → Faq → ContactSection (+ согласие 152-ФЗ) →
  │         Footer; /privacy — политика конфиденциальности
  │
  ├── MaxFloatButton (client) — официальный логотип MAX + подсказка;
  │     ведёт на мини-приложение (диплинк бота max.ru/<bot>?startapp)
  ├── ContactSection (client) ──POST /request.php──► site_requests (MySQL)
  │     запасной вариант — mailto:ole.g.ko.22@yandex.ru
  ├── Analytics (client) ── Яндекс.Метрика + GA4 (при заданных ID в .env)
  └── MaxWidget (client)  — демо мини-приложения MAX, работает локально

Мини-приложение MAX (maxapp/, открывается внутри MAX)
  ├── вкладка «ИИ» ──POST maxapp/chat.php──► llm.php ──► модель (LLM_* из config.php)
  └── вкладка «Заявка» ──POST maxapp/api.php──► maxapp_requests (MySQL)

Чат-бот MAX
  └── вебхук bot.php ──► bot_messages, bot_requests; ответ через llm.php
```

ИИ-консультант живёт в мини-приложении и боте; на сайте отдельного
чат-виджета нет. База данных одна, таблицы — отдельные по каналам
(см. [database.md](database.md)).

## Два режима развёртывания

| Режим | Где | Чат | Сборка |
| --- | --- | --- | --- |
| Node (standalone) | VPS, Vercel | `POST /api/chat` (route.ts + z-ai-web-dev-sdk) | `npm run build` |
| Статика + PHP | shared-хостинг (PHP 8.5, MySQL 8.4) | `POST /chat.php` (cURL, ключи в config.php) | `npm run build:static` → `out/` |

Выбор задаётся переменной `NEXT_PUBLIC_CHAT_ENDPOINT` в `.env` при
сборке. Детали — в [deployment.md](deployment.md).

## Стек

| Слой | Технология |
| --- | --- |
| Фреймворк | Next.js 16 (App Router), `output: "standalone"` |
| Язык | TypeScript 5 |
| UI | React 19, shadcn/ui (стиль New York), Radix UI, Lucide-иконки |
| Стили | Tailwind CSS 4 + tw-animate-css, семантические токены в `globals.css` |
| Анимации | Framer Motion + CSS-анимации (`--animate-sun-glow`, `--animate-rays`…) |
| Темы | next-themes (light по умолчанию, тёмная — кремовая инверсия) |
| БД | Prisma 6 + SQLite (модели `User`, `Post`; подключение готово, UI пока не использует) |
| ИИ | `z-ai-web-dev-sdk` — только на сервере, в API-роуте `/api/chat` |

## Структура каталогов

```
prisma/schema.prisma        # схема БД (SQLite; User, Post)
public/                     # db.php, llm.php, request.php, bot.php, health.php,
                            # config.example.php, logo.png, logo.svg, max-logo.svg
deploy/                     # .htaccess для shared-хостинга
scripts/build-static.mjs    # сборка статического экспорта для PHP-хостинга
src/app/
  layout.tsx                # шрифты, метаданные, верификация вебмастеров, Analytics
  page.tsx                  # композиция лендинга
  privacy/page.tsx          # политика конфиденциальности (152-ФЗ)
  sitemap.ts, robots.ts     # SEO-файлы, генерируются при сборке
  globals.css               # токены тёплой темы, тёмная тема, кастомные анимации
  api/chat/route.ts         # API ИИ-консультанта (Node-режим)
  api/route.ts              # GET health-check
src/components/
  landing/                  # секции лендинга (Header, Hero, Services, SeoSection…)
  landing/RatingsStrip.tsx  # рейтинги Яндекс/Google/2GIS на первом экране
  landing/Analytics.tsx     # счётчики Метрики/GA4 (подключаются при наличии ID)
  landing/MaxWidget.tsx     # демо мини-приложения MAX (меню/корзина)
  landing/anim/             # GlowCard, Magnetic, Marquee, SpotlightTracker, WordReveal
  ui/                       # shadcn/ui-компоненты
  theme-provider.tsx        # обёртка next-themes
  theme-toggle.tsx          # переключатель темы
src/hooks/                  # use-toast, use-mobile
src/lib/
  ai.ts                     # клиент ИИ (Node): подключение из .env с откатом на .z-ai-config
  db.ts                     # singleton PrismaClient
  utils.ts                  # cn()
```

## Ключевые решения

### Секции лендинга
Каждая секция — самостоятельный компонент в `src/components/landing/`,
секциям присвоены якоря `id` для навигации: `top`, `services`, `works`,
`industries`, `seo`, `pricing`, `reviews`, `faq`, `contacts`. Header
строит меню из групп `NAV_GROUPS` и прокручивает к якорям; на мобильных —
Sheet-меню. Секция «SEO и аналитика» (`SeoSection`) демонстрирует
клиентам аналитические возможности — лендинг использует их сам.

### Рейтинги и аналитика
`RatingsStrip` в Hero показывает бейджи Яндекс Карты / Google / 2GIS;
значения читаются из `NEXT_PUBLIC_*`-переменных при сборке, пустые
скрываются (не публикуем фиктивные цифры). `Analytics` подключает
Яндекс.Метрику и GA4 только при заданных ID; верификационные метатеги
прописываются в `layout.tsx` через `metadata.verification`. Подробности —
в [seo-analytics.md](seo-analytics.md).

### Персональные данные (152-ФЗ)
Форма заявки требует явного согласия (чекбокс, без него заявка не
отправится) со ссылкой на страницу `/privacy` — политика обработки
персональных данных ИП Колупанова О.А.

### Тема
Цвета заданы семантическими CSS-переменными (`--brand`, `--surface`,
`--card-soft`…) в `globals.css` и проброшены в Tailwind через `@theme inline`.
Светлая тема — кремовая («тёплая»), тёмная — её инверсия. Шрифты:
Unbounded (дисплейный), Manrope (текст), Geist Mono (код) — подключены
через `next/font/google`, Next.js хостит их сам.

### Форма заявки
`ContactSection` не имеет бэкенд-обработчика: по сабмиту формируется
`mailto:`-ссылка с темой и телом письма. Это осознанно — заявки падают
на почту студии без серверной части. Если понадобится сохранять заявки
в БД, точка расширения — новый API-роут + модель Prisma.

### База данных
Prisma подключена и сгенерирована (`src/lib/db.ts`, singleton с защитой
от горячего релоадя в dev), но страницы её пока не используют. Схема
содержит типовые модели `User`/`Post` — готовая точка входа для блога,
отзывов или хранения заявок.

### Производительность и сборка
- Node-режим: `next.config.ts` — `output: "standalone"` (самодостаточная
  сборка для VPS).
- Статический экспорт: `EXPORT_MODE=1 npm run build:static` →
  `output: "export"`, результат в `out/`, API-роуты временно убираются
  скриптом `scripts/build-static.mjs`.
- `reactStrictMode: false`, `typescript.ignoreBuildErrors: true`
  (наследие шаблона; для строгого продакшена стоит включить обратно).
- Тяжёлые анимации — CSS-based; Framer Motion используется точечно
  (Header, Hero, секции).

## Поток данных ИИ-консультанта

Подробно — в [ai-consultant.md](ai-consultant.md). Кратко:

- **мини-приложение MAX**: `app.js` шлёт `POST maxapp/chat.php` с
  `{message, history}`, тот вызывает общий `llm.php` (ключи в config.php)
  и возвращает `{reply}`; ответ печатается на клиенте;
- **чат-бот MAX**: `bot.php` сохраняет сообщение в `bot_messages`,
  вызывает `llm.php` и отправляет ответ через API MAX;
- **Node-режим**: API-роут `/api/chat` (`src/lib/ai.ts`, ключи в `.env`)
  остаётся точкой входа для программных интеграций — интерфейс сайта его
  не использует: чат-виджет на лендинге отсутствует.
