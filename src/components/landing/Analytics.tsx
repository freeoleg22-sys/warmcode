"use client";

import { useEffect } from "react";

/**
 * Счётчики аналитики: Яндекс.Метрика и Google Analytics 4.
 *
 * Подключаются только если при сборке заданы переменные окружения
 * (см. doc/seo-analytics.md):
 *   NEXT_PUBLIC_YM_ID — номер счётчика Яндекс.Метрики;
 *   NEXT_PUBLIC_GA_ID — идентификатор потока GA4 (G-XXXXXXXXXX).
 *
 * Без ID в .env компонент ничего не рендерит и скрипты не грузятся —
 * сайт остаётся «чистым» в разработке и на превью.
 */

declare global {
  interface Window {
    ym?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function Analytics() {
  const ymId = process.env.NEXT_PUBLIC_YM_ID?.trim();
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();

  useEffect(() => {
    /* --- Яндекс.Метрика --- */
    if (ymId && /^\d+$/.test(ymId) && !document.getElementById("ym-script")) {
      const script = document.createElement("script");
      script.id = "ym-script";
      script.async = true;
      script.src = "https://mc.yandex.ru/metrika/tag.js";
      script.onload = () => {
        window.ym?.(Number(ymId), "init", {
          clickmap: true,
          trackLinks: true,
          accurateTrackBounce: true,
          webvisor: true,
        });
      };
      document.head.appendChild(script);
    }

    /* --- Google Analytics 4 --- */
    if (gaId && /^G-[A-Z0-9]+$/i.test(gaId) && !document.getElementById("ga-script")) {
      const gtagLib = document.createElement("script");
      gtagLib.async = true;
      gtagLib.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      document.head.appendChild(gtagLib);

      const gtagInit = document.createElement("script");
      gtagInit.id = "ga-script";
      gtagInit.innerHTML = [
        "window.dataLayer = window.dataLayer || [];",
        "function gtag(){dataLayer.push(arguments);}",
        `gtag('js', new Date());`,
        `gtag('config', '${gaId}');`,
      ].join("\n");
      document.head.appendChild(gtagInit);
    }
  }, [ymId, gaId]);

  /* noscript-фалбэк для Метрики, чтобы считать визиты без JS */
  if (!ymId && !gaId) return null;

  return (
    <>
      {ymId && /^\d+$/.test(ymId) ? (
        <noscript>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://mc.yandex.ru/watch/${ymId}`}
              style={{ position: "absolute", left: "-9999px" }}
              alt=""
            />
          </div>
        </noscript>
      ) : null}
    </>
  );
}
