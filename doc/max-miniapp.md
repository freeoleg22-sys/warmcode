# Мини-приложение MAX (max.devalab.ru)

Мобильное SPA-приложение внутри мессенджера MAX: услуги, заявка с
автозаполнением из профиля MAX, контакты. Заявки сохраняются в MySQL —
это первая часть мини-CRM тарифа «Бизнес».

## Код

| Файл (папка `maxapp/`) | Роль |
| --- | --- |
| `index.html` | SPA с тремя вкладками (Услуги / Заявка / Контакты), нижний таб-бар |
| `styles.css` | Тёплая тема лендинга, mobile-first, `env(safe-area-inset-*)` для вьюпорта MAX |
| `app.js` | MAX Bridge: пользователь, requestContact, гаптика, отправка формы |
| `api.php` | Валидация initData + сохранение заявки в MySQL |
| `.htaccess` | UTF-8, защита config.php, кэш |
| `config.php` | Копия `public/config.example.php` — реквизиты БД, ключ ИИ, `maxBotToken` |
| `preview.html` | Страница-обёртка для предпросмотра 390px в браузере (в архив деплоя не входит) |

## MAX Bridge — что используется

Подключение: `<script src="https://st.max.ru/js/max-web-app.js"></script>`
→ глобальный `window.WebApp`, без отдельной инициализации.

| Метод | В приложении |
| --- | --- |
| `initDataUnsafe.user` | Приветствие, фото, автозаполнение имени |
| `initData` | Передаётся на сервер для подписи (валидация) |
| `platform` | Бейдж «MAX · ios/android/web» |
| `requestContact()` | Кнопка «Поделиться номером из MAX» — телефон без ввода |
| `enableClosingConfirmation()` | Защита заполненной формы от случайного закрытия |
| `HapticFeedback` | Отклики на выбор вкладок и результат отправки |
| `openLink(url)` | Внешние ссылки (политика, телефон, сайт) |
| `shareMaxContent({text, link})` | «Поделиться приложением в MAX» |

Вне MAX приложение работает в деградированном режиме: баннер-подсказка,
форма с ручным заполнением — заявки всё равно сохраняются.

## Валидация initData (сервер)

Официальный алгоритм MAX (реализован в `maxapp/api.php`, порт с
документации):

1. из `initData` получить пары `key=value`, URL-декодировать значения;
2. отделить `hash`, остальные ключи отсортировать a→z;
3. `launch_params = "key1=value1\nkey2=value2…"`;
4. `secret_key = HMAC_SHA256("WebAppData", BOT_TOKEN)`;
5. `hash = hex(HMAC_SHA256(secret_key, launch_params))`;
6. сравнить с присланым `hash` (hash_equals) + проверить свежесть
   `auth_date` (≤ 1 часа).

Токен бота — `maxBotToken` в `config.php` (панель dev.max.ru).
Без токена заявки сохраняются с `validated=0` — форма не блокируется.

Проверка телефона из `requestContact()`: подпись
`HMAC_SHA256("auth_date=…\nphone=7XXXXXXXXXX\nuser_id=…", botToken)`
— при совпадении заявка помечается `phone_verified=1`.

## База данных

Таблица `max_requests` создаётся автоматически при первой заявке:

```
id, created_at, max_user_id, max_username, max_name,
name, contact, service, message, platform,
validated, phone_verified
```

Смотреть заявки — phpMyAdmin в панели Timeweb. Просмотр заявок
админ-страницей — следующий шаг мини-CRM.

## Деплой

1. Загрузите содержимое `max-deploy.zip` (или папки `maxapp/`) в корень
   поддомена max.devalab.ru на Timeweb (папки доменов — соседи основного
   сайта на аккаунте). **Не загружайте сюда лендинг** (warmcode-deploy.zip)
   — иначе в MAX будет открываться сайт вместо приложения.
2. В `config.php` заполните: `db.password`, `apiKey`, `maxBotToken`.
3. На платформе партнёров (business.max.ru/self → Чат-боты → выбрать
   бота → ⋮ → Настройки) в поле URL укажите `https://max.devalab.ru`
   и выберите вид кнопки (например «Открыть»). Кнопка появится в чате
   с ботом.
4. Проверки:
   - открыть `https://max.devalab.ru` в браузере — баннер-фолбэк,
     форма работает вручную;
   - открыть из MAX (кнопка в чате бота или диплинк
     `https://max.ru/se15293351_bot?startapp`) — автозаполнение имени,
     бейдж «MAX · ios/android/web»;
   - оставить заявку — строка в `max_requests`.

## Плавающая кнопка на лендинге

Кнопка MAX на сайте ведёт на диплинк бота
`https://max.ru/se15293351_bot?startapp` — по документации он открывает
мини-приложение напрямую, без запуска самого бота. Адрес настраивается
`NEXT_PUBLIC_MAX_BOT_URL` в `.env` при сборке.
