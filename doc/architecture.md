# Архитектура проекта

## Общая схема

```
Браузер
  │
  ├── Лендинг (server components, src/app/page.tsx)
  │     └── Секции: Hero → Marquee → Pain → Services → Works →
  │         MaxSection → Industries → Process → Pricing → Reviews →
  │         Faq → ContactSection → Footer
  │
  ├── BotWidget (client)  ──POST /api/chat──►  ИИ-провайдер (z-ai-web-dev-sdk)
  ├── MaxWidget (client)  — демо мини-приложения MAX, работает локально
  └── ContactSection      — форма заявки → mailto:ole.g.ko.22@yandex.ru
```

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
public/                     # logo.svg, robots.txt
src/app/
  layout.tsx                # шрифты Unbounded/Manrope/Geist Mono, метаданные, ThemeProvider
  page.tsx                  # композиция лендинга
  globals.css               # токены тёплой темы, тёмная тема, кастомные анимации
  api/chat/route.ts         # API ИИ-консультанта
  api/route.ts              # GET health-check
src/components/
  landing/                  # секции лендинга (Header, Hero, Services, Pricing…)
  landing/BotWidget.tsx     # плавающий чат ИИ-консультанта
  landing/MaxWidget.tsx     # демо мини-приложения MAX (меню/корзина)
  landing/anim/             # GlowCard, Magnetic, Marquee, SpotlightTracker, WordReveal
  ui/                       # shadcn/ui-компоненты
  theme-provider.tsx        # обёртка next-themes
  theme-toggle.tsx          # переключатель темы
src/hooks/                  # use-toast, use-mobile
src/lib/
  ai.ts                     # клиент ИИ: подключение из .env с откатом на .z-ai-config
  db.ts                     # singleton PrismaClient
  utils.ts                  # cn()
```

## Ключевые решения

### Секции лендинга
Каждая секция — самостоятельный компонент в `src/components/landing/`,
секциям присвоены якоря `id` для навигации: `top`, `services`, `works`,
`industries`, `pricing`, `reviews`, `faq`, `contacts`. Header строит меню
из групп `NAV_GROUPS` и прокручивает к якорям; на мобильных — Sheet-меню.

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
- `next.config.ts`: `output: "standalone"` — самодостаточная сборка для
  продакшена (сервер + минимизированные node_modules).
- `reactStrictMode: false`, `typescript.ignoreBuildErrors: true`
  (наследие шаблона; для строгого продакшена стоит включить обратно).
- Тяжёлые анимации — CSS-based; Framer Motion используется точечно
  (Header, Hero, секции).

## Поток данных ИИ-консультанта

Подробно — в [ai-consultant.md](ai-consultant.md). Кратко:

1. `BotWidget` собирает историю диалога на клиенте.
2. `POST /api/chat` с `{ message, history }`.
3. Роут валидирует тело, режет историю до `AI_CONSULTANT_HISTORY_LIMIT`,
   создаёт клиент SDK (`src/lib/ai.ts`) и вызывает `chat.completions.create`
   с системным промптом.
4. Ответ `{ reply }` возвращается клиенту; при ошибке — показывается
   fallback-сообщение с телефоном студии.
