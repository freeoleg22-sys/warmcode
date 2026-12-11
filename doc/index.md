# Документация проекта «Тёплый Код»

Продающий лендинг веб-студии «Тёплый Код» (г. Барнаул) со встроенным
ИИ-консультантом. Код, который греет бизнес.

## Состав документации

| Документ | О чём |
| --- | --- |
| [architecture.md](architecture.md) | Архитектура проекта, стек, структура каталогов, поток данных |
| [ai-consultant.md](ai-consultant.md) | Как устроен ИИ-консультант: API `/api/chat`, системный промпт, история диалога |
| [environment.md](environment.md) | Переменные окружения, скрипты, работа с базой данных Prisma |
| [deployment.md](deployment.md) | Сборка и развёртывание: standalone-сборка Next.js, VPS, Vercel, Docker |

## Краткая справка

- **Назначение** — сайт студии: услуги, работы, тарифы, заявки + плавающий
  ИИ-чат, который отвечает на вопросы о ценах и сроках.
- **Стек** — Next.js 16 (App Router), TypeScript 5, Tailwind CSS 4,
  shadcn/ui, Framer Motion, Prisma + SQLite.
- **Пакетный менеджер** — [Bun](https://bun.sh).
- **Локальный запуск** — `bun install`, `cp .env.example .env`, `bun run db:push`,
  `bun run dev` → http://localhost:3000.

## Где что искать

```
src/
├── app/
│   ├── page.tsx            # лендинг: сборка всех секций
│   ├── layout.tsx          # шрифты, метаданные, тема
│   ├── globals.css         # тёплая тема (кремовая/тёмная), токены Tailwind
│   └── api/
│       ├── chat/route.ts   # ИИ-консультант (POST)
│       └── route.ts        # служебный health-check (GET)
├── components/
│   ├── landing/            # секции лендинга и виджеты (Bot, Max)
│   │   └── anim/           # анимации: Marquee, Magnetic, GlowCard, WordReveal…
│   └── ui/                 # компоненты shadcn/ui
├── hooks/                  # use-toast, use-mobile
└── lib/
    ├── ai.ts               # клиент ИИ (подключение из .env)
    ├── db.ts               # singleton PrismaClient
    └── utils.ts            # cn() и хелперы
```

## Контакты студии

- Телефон: +7 996 708-28-57
- Почта: ole.g.ko.22@yandex.ru
- Адрес: Барнаул, ул. Партизанская, 70, ТОЦ, офис O2
