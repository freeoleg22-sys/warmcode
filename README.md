# Тёплый Код — сайт студии 🔥

Продающий лендинг веб-студии **«Тёплый Код»** (г. Барнаул): сайты,
мини-приложения MAX и ИИ-чат-боты для клиник, трансфера, гостеприимства
и клининга. *Код, который греет бизнес.*

Встроенный **ИИ-консультант** — плавающий чат на странице — отвечает
на вопросы о тарифах, сроках и порядке работы. На странице также
демо мини-приложения MAX (виджет меню/корзины) и форма заявки.

## Стек

| Слой | Технология |
| --- | --- |
| Фреймворк | **Next.js 16** (App Router, standalone-сборка) + **TypeScript 5** |
| UI | **React 19**, shadcn/ui (New York), Radix UI, Lucide-иконки |
| Стили | **Tailwind CSS 4** — тёплая кремовая тема, светлая/тёмная |
| Анимации | **Framer Motion** + CSS-анимации (Marquee, Magnetic, GlowCard…) |
| БД | **Prisma 6** + SQLite |
| ИИ | `z-ai-web-dev-sdk` (серверная часть) |
| Рантайм | [Bun](https://bun.sh) |

## Быстрый старт

```bash
bun install
cp .env.example .env        # заполните значения (см. doc/environment.md)
bun run db:push             # создать/обновить SQLite-базу
bun run dev                 # http://localhost:3000
```

Продакшен:

```bash
bun run build
bun run start               # standalone-сервер на :3000
```

## Переменные окружения (.env)

| Переменная | Назначение |
| --- | --- |
| `DATABASE_URL` | Путь к SQLite-базе (`file:./db/custom.db`) |
| `ZAI_BASE_URL` | Адрес API ИИ-провайдера. Пусто — берётся из стандартного `.z-ai-config` |
| `ZAI_API_KEY` | Ключ доступа к API. Пусто — берётся из стандартного `.z-ai-config` |
| `ZAI_CHAT_ID` / `ZAI_USER_ID` / `ZAI_TOKEN` | Опциональные служебные заголовки провайдера |
| `AI_CONSULTANT_MODEL` | Модель ответов консультанта (пусто — модель по умолчанию) |
| `AI_CONSULTANT_TEMPERATURE` | Творческая свобода ответа, 0–1 (по умолчанию `0.4`) |
| `AI_CONSULTANT_HISTORY_LIMIT` | Сколько последних сообщений диалога помнить (по умолчанию `8`) |

Файл `.env` не коммитится (см. `.gitignore`); шаблон — `.env.example`.
Полное описание — [doc/environment.md](doc/environment.md).

## Структура

- `src/app/page.tsx` — лендинг: Header, Hero, Services, Works, MaxSection,
  Industries, Process, Pricing, Reviews, Faq, ContactSection, Footer
- `src/app/api/chat/route.ts` — API ИИ-консультанта (системный промпт, история диалога)
- `src/lib/ai.ts` — клиент ИИ: подключение из `.env` с откатом на дефолтный конфиг SDK
- `src/components/landing/BotWidget.tsx` — плавающий чат-виджет консультанта
- `src/components/landing/MaxWidget.tsx` — демо мини-приложения MAX
- `src/components/landing/*` — секции лендинга, `anim/*` — анимации
- `prisma/schema.prisma` — схема БД

## Документация

Подробные руководства — в папке [`doc/`](doc/index.md):

- [Архитектура и структура проекта](doc/architecture.md)
- [ИИ-консультант: API `/api/chat`, промпт, настройка](doc/ai-consultant.md)
- [Переменные окружения и скрипты](doc/environment.md)
- [Сборка и развёртывание: VPS, Vercel, Docker](doc/deployment.md)

## Скрипты

```bash
bun run dev       # дев-сервер на :3000
bun run build     # прод-сборка (standalone)
bun run start     # прод-сервер
bun run lint      # ESLint
bun run db:push   # применить схему Prisma к SQLite
```

## Контакты студии

- Телефон: +7 996 708-28-57
- Почта: ole.g.ko.22@yandex.ru
- Адрес: Барнаул, ул. Партизанская, 70, ТОЦ, офис O2

---

© ИП Колупанов Олег Алексеевич · [freeoleg22-sys/warmcode](https://github.com/freeoleg22-sys/warmcode)
