# Сборка и развёртывание

## Локальная проверка прод-сборки

```bash
bun run build
bun run start        # NODE_ENV=production bun .next/standalone/server.js
```

Конфигурация Next.js использует `output: "standalone"`: после сборки
`.next/standalone/` содержит самодостаточный сервер. Скрипт `build`
дополнительно копирует в него `.next/static` и `public` — это
обязательный шаг для standalone-режима.

## Что нужно на сервере

1. Node.js 20+ **или** Bun 1.1+.
2. Переменные окружения (см. [environment.md](environment.md)):
   минимум `DATABASE_URL`; для ИИ-консультанта — `ZAI_BASE_URL`
   и `ZAI_API_KEY` (либо файл `.z-ai-config` рядом с сервером).
3. Перед первым запуском применить схему БД:
   `bun run db:generate && bun run db:push`.

## Вариант 1: VPS (рекомендуется для проекта)

```bash
# на сервере
git clone https://github.com/freeoleg22-sys/warmcode.git
cd warmcode
bun install
cp .env.example .env && nano .env       # заполнить ключи
bun run db:generate
bun run db:push
bun run build

# запуск с автоперезапуском (systemd)
sudo tee /etc/systemd/system/warmcode.service >/dev/null <<'EOF'
[Unit]
Description=warmcode landing
After=network.target

[Service]
WorkingDirectory=/opt/warmcode
Environment=NODE_ENV=production
EnvironmentFile=/opt/warmcode/.env
ExecStart=/usr/local/bin/bun .next/standalone/server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl enable --now warmcode
```

Сервер слушает порт 3000 (порт по умолчанию standalone-сервера;
меняется переменной `PORT`). Проксируйте 80/443 через Nginx или
Caddy на `127.0.0.1:3000`, TLS — через certbot/Caddy automatic HTTPS.

## Вариант 2: Vercel

1. Import Git Repository → `freeoleg22-sys/warmcode`.
2. Framework preset: Next.js (определяется автоматически).
3. Environment Variables: добавить `DATABASE_URL` и ключи `ZAI_*`,
   `AI_CONSULTANT_*`.
4. Deploy.

Нюансы:
- SQLite на serverless-платформах не персистентен — для продакшена
  на Vercel переключите Prisma на Turso/PostgreSQL
  (`provider` в `schema.prisma`) или используйте `@prisma/accelerate`.
- Скрипт `build` с `cp` рассчитан на Unix-оболочку — на Vercel
  (Linux) работает корректно.

## Вариант 3: Docker (набросок)

```dockerfile
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:1 AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run db:generate && bun run build

FROM oven/bun:1 AS run
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.next/standalone ./
EXPOSE 3000
CMD ["bun", "server.js"]
```

Каталог БД подключайте volume'ом:

```bash
docker run -p 3000:3000 \
  -e DATABASE_URL=file:./db/custom.db \
  -e ZAI_BASE_URL=... -e ZAI_API_KEY=... \
  -v warmcode-db:/app/db warmcode
```

## Чек-лист перед публичным запуском

- [ ] Заполнен `.env` (ключи провайдера, `DATABASE_URL`).
- [ ] `bun run build` проходит без ошибок, `bun run start` отвечает на :3000.
- [ ] ИИ-консультант отвечает (проверить `POST /api/chat`).
- [ ] Настроен обратный прокси + HTTPS.
- [ ] Для публичного домена обновить `metadataBase`/OG-ссылки в `layout.tsx` при необходимости.
- [ ] Рассмотреть rate-limit на `/api/chat` (см. ai-consultant.md).
- [ ] `robots.txt` и OG-изображение соответствуют финальному домену.
