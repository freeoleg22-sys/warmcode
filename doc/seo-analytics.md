# SEO и аналитика

Как лендинг «продаёт сам себя» и что нужно настроить владельцу после
запуска на реальном домене. Все значения задаются переменными окружения
(`.env` при сборке) — см. [environment.md](environment.md).

## Что уже встроено

| Инструмент | Реализация в коде |
| --- | --- |
| Яндекс.Метрика | `src/components/landing/Analytics.tsx` — подключается при заданном `NEXT_PUBLIC_YM_ID`, включая webvisor и noscript-фалбэк |
| Google Analytics 4 | тот же компонент, `NEXT_PUBLIC_GA_ID` (формат `G-XXXXXXXXXX`) |
| Верификация вебмастеров | метатеги в `<head>` из `NEXT_PUBLIC_YANDEX_VERIFICATION`, `NEXT_PUBLIC_GOOGLE_VERIFICATION`, `NEXT_PUBLIC_2GIS_VERIFICATION` (`layout.tsx`, ключ `metadata.verification`) |
| HTML-файл подтверждения | положите файл от вебмастера (например `yandex_9f2a8c1b2345.html`) в `public/` — он попадёт в корень сайта при сборке |
| sitemap.xml и robots.txt | генерируются при сборке из `src/app/sitemap.ts` и `src/app/robots.ts`; адрес сайта — `NEXT_PUBLIC_SITE_URL` |
| Рейтинги на главной | `src/components/landing/RatingsStrip.tsx` — бейджи Яндекс/Google/2GIS после блока статистики в Hero |
| Секция «SEO и аналитика» | `src/components/landing/SeoSection.tsx` — презентует эти возможности клиентам (якорь `#seo`) |

## Настройка после получения домена

1. **Метатеги верификации.** Добавьте сайт в Яндекс.Вебмастер и
   Google Search Console, выберите способ подтверждения «метатег»,
   впишите значения в `.env`:

   ```env
   NEXT_PUBLIC_YANDEX_VERIFICATION=9f2a8c1b2345abcd
   NEXT_PUBLIC_GOOGLE_VERIFICATION=google-site-verification-value
   NEXT_PUBLIC_2GIS_VERIFICATION=...
   ```

   Пересоберите сайт (`npm run build:static`) — метатеги появятся в `<head>`.

2. **HTML-файл подтверждения.** Если площадка требует файл — скачайте
   его и сохраните в `public/` до сборки. Для already-sсобранной статики
   просто положите файл в корень `out/` (и на хостинг).

3. **Счётчики.** Создайте счётчик в Метрике и поток данных в GA4:

   ```env
   NEXT_PUBLIC_YM_ID=12345678
   NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
   ```

4. **Рейтинги на первом экране.** Возьмите реальные цифры с карточек
   организации (Яндекс Карты → «Поделиться» → ссылка; аналогично 2GIS
   и Google) и заполните в `.env`:

   ```env
   NEXT_PUBLIC_RATING_YANDEX=5
   NEXT_PUBLIC_PROFILE_YANDEX_URL=https://yandex.ru/maps/org/...
   NEXT_PUBLIC_RATING_GOOGLE=5
   NEXT_PUBLIC_PROFILE_GOOGLE_URL=https://g.page/r/...
   NEXT_PUBLIC_RATING_2GIS=5
   NEXT_PUBLIC_PROFILE_2GIS_URL=https://2gis.ru/...
   ```

   Бейджи показывают логотип площадки, 5 звёзд и цифру рейтинга
   («Рейтинг в Яндексе», «Рейтинг в Google», «Рейтинг в 2ГИС»).
   Пустое значение — бейдж не показывается: на сайте публикуются только
   реальные цифры. Демо-значения для предпросмотра можно вписать в
   локальный `.env` (он не коммитится).

5. **Отзывы с Яндекс Карт и 2GIS на сайте.** Сейчас отзывы выводятся
   в секции «Нам доверяют» (статичные карточки из реальных писем
   клиентов). Автоподтягивание оценок и свежих отзывов через API
   Яндекс Карт / 2GIS — следующий шаг: потребуется API-ключ площадки
   (для 2GIS — ключ партнёра), вынести в [ai-consultant.md]-подобный
   серверный прокси, чтобы ключ не попал в браузер.

## Чек-лист перед публикацией

- [ ] `NEXT_PUBLIC_SITE_URL` = финальный домен (sitemap, robots, canonical, OG)
- [ ] Метатеги верификации и/или HTML-файлы подтверждения на месте
- [ ] Счётчики Метрики/GA4 отвечают (проверить визит в отчётах)
- [ ] Рейтинги — реальные значения и рабочие ссылки на карточки
- [ ] `https://домен/sitemap.xml` и `https://домен/robots.txt` открываются
- [ ] Форма заявки: чекбокс согласия ведёт на `/privacy`
