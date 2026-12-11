# Сборка и развёртывание

Проект поддерживает **два способа размещения** (см. architecture.md):

- **Статический экспорт + PHP** — для shared-хостинга с PHP 8.x
  (основной способ: один аккаунт хостит до 15 клиентских сайтов,
  безлимитные MySQL-базы, бесплатная почта для доменов).
- **Node-режим (standalone)** — VPS или Vercel, API-роут Next.js жив.

## Вариант 1: shared-хостинг с PHP (основной)

На хостинге нет Node.js — лендинг собирается в чистую статику, а чат
обслуживает `chat.php`.

### Сборка

```bash
npm run build:static
```

Скрипт (`scripts/build-static.mjs`):
1. временно убирает `src/app/api` (в экспорте POST-роуты запрещены —
   чат на хостинге обслуживает `chat.php`);
2. запускает `next build` с `EXPORT_MODE=1` (`output: "export"`);
3. возвращает API-роуты;
4. копирует `deploy/` (`chat.php`, `config.example.php`, `.htaccess`) в `out/`.

Результат — папка **`out/`**: чистые HTML/CSS/JS + `robots.txt` +
`sitemap.xml` + `404.html` + `chat.php`.

### Перед загрузкой на хостинг

1. Заполните `.env` перед сборкой: `NEXT_PUBLIC_SITE_URL` (домен),
   верификации и счётчики (см. [seo-analytics.md](seo-analytics.md)),
   `NEXT_PUBLIC_CHAT_ENDPOINT=/chat.php`,
   рейтинги на первом экране.
2. Скопируйте `public/config.example.php` → `public/config.php`
   и впишите ключ ИИ-провайдера (`apiKey`, `baseUrl`, `allowedOrigin`).
   `config.php` не коммитится (в `.gitignore`) и защищён в `.htaccess`.
3. Убедитесь, что на хостинге PHP 8.1+ и расширение cURL включено.

### Загрузка

Панель хостинга (файловый менеджер/FTP): загрузите содержимое `out/`
в корень сайта (например `~/public_html` или папку домена третьего
уровня `client.warm-code.studio`). Структура:

```
public_html/
├── index.html        # лендинг
├── privacy/index.html# политика конфиденциальности
├── 404.html
├── robots.txt, sitemap.xml
├── _next/            # статика Next.js (CSS/JS/шрифты)
├── chat.php          # ИИ-чат
├── config.php        # ключи ИИ (создаётся вручную, не коммитится)
└── .htaccess         # кэш, UTF-8, защита config.php
```

Для каждого клиентского сайта — своя папка домена на том же аккаунте;
базы MySQL заказчика (расписания, заявки, пользователи мини-CRM)
создаются в панели хостинга с кодировкой utf8mb4.

### Проверка после загрузки

- `https://домен/` открывается, стили загружены (не «голый» HTML);
- `https://домен/chat.php` на POST отвечает JSON (без ключа — 500 с
  понятной ошибкой);
- чат-виджет на сайте отвечает (или показывает fallback — тогда
  проверьте `config.php`);
- `https://домен/sitemap.xml` и `/robots.txt` открываются.

## Поддомен для мини-приложения MAX

Мини-приложение (папка `maxapp/`, архив `max-deploy.zip`) ставится
отдельно в корень поддомена `max.devalab.ru` — см.
[max-miniapp.md](max-miniapp.md). Реквизиты БД те же; `config.php`
кладётся в папку поддомена (api.php ищет его сначала рядом, затем выше).

## Вариант 2: VPS (Node-режим)

```bash
git clone https://github.com/freeoleg22-sys/warmcode.git
cd warmcode
npm install
cp .env.example .env && nano .env       # NEXT_PUBLIC_CHAT_ENDPOINT=/api/chat
npx prisma generate && npx prisma db push
npm run build                           # standalone + копирование static/public
node .next/standalone/server.js         # порт 3000; переменная PORT меняет
```

Для автозапуска — systemd-юнит (см. git-историю этого файла) или
`pm2 start .next/standalone/server.js --name warmcode`. Проксируйте
80/443 через Nginx/Caddy на `127.0.0.1:3000`.

## Вариант 3: Vercel

1. Import Git Repository → `freeoleg22-sys/warmcode`.
2. Environment Variables: `NEXT_PUBLIC_*` и ключи `ZAI_*`.
3. Deploy.

Нюансы: SQLite на serverless не персистентен (переведите Prisma на
Turso/PostgreSQL или используйте Accelerate); скрипт `build` с `cp`
рассчитан на Unix-оболочку — на Vercel корректен.

## Вариант 4: Docker (Node-режим)

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build /app/.next/standalone ./
EXPOSE 3000
CMD ["node", "server.js"]
```

Каталог БД подключайте volume'ом.

## Чек-лист перед публичным запуском

- [ ] `.env` заполнен: `NEXT_PUBLIC_SITE_URL`, счётчики, верификации, рейтинги
- [ ] `NEXT_PUBLIC_CHAT_ENDPOINT` соответствует режиму (`/chat.php` или `/api/chat`)
- [ ] PHP-режим: `config.php` с ключом ИИ загружен на хостинг и защищён `.htaccess`
- [ ] Прод-сборка проходит, чат отвечает, fallback-ошибки проверены
- [ ] HTTPS + обратный прокси настроены
- [ ] `/privacy` доступна, чекбокс согласия в форме работает (152-ФЗ)
- [ ] Рассмотреть rate-limit на чат-эндпоинт (см. ai-consultant.md)
