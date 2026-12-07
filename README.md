# Тёплый Код — сайт студии

Продающий лендинг веб-студии «Тёплый Код» (г. Барнаул): сайты, мини-приложения MAX и ИИ-чат-боты для клиник, трансфера, гостеприимства и клининга.

Встроенный **ИИ-консультант** (плавающий чат на странице) отвечает на вопросы о тарифах, сроках и порядке работы.

## Стек

- **Next.js 16** (App Router) + **TypeScript 5**
- **Tailwind CSS 4** + **shadcn/ui** (New York) + Lucide-иконки
- **Framer Motion** для анимаций
- **Prisma** + SQLite
- ИИ — `z-ai-web-dev-sdk` (серверная часть)

## Быстрый старт

```bash
bun install
cp .env.example .env        # заполните значения (см. ниже)
bun run db:push             # создать/обновить SQLite-базу
bun run dev                 # http://localhost:3000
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

## Структура

- `src/app/api/chat/route.ts` — API ИИ-консультанта (системный промпт, история диалога)
- `src/lib/ai.ts` — клиент ИИ: подключение из `.env` с откатом на дефолтный конфиг SDK
- `src/components/landing/BotWidget.tsx` — плавающий чат-виджет консультанта
- `src/components/landing/MaxWidget.tsx` — демо мини-приложения MAX (открывается из секции «Мини-приложение MAX»)
- `src/components/landing/*` — секции лендинга
- `prisma/schema.prisma` — схема БД

## Скрипты

```bash
bun run dev     # дев-сервер на :3000
bun run lint    # ESLint
bun run db:push # применить схему Prisma к SQLite
```

## Контакты студии

- Телефон: +7 996 708-28-57
- Почта: ole.g.ko.22@yandex.ru
- Адрес: Барнаул, ул. Партизанская, 70, ТОЦ, офис O2
