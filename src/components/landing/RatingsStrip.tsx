"use client";

import { motion } from "framer-motion";

/**
 * Рейтинги студии на площадках — Яндекс, Google (Карты), 2ГИС.
 * Дизайн повторяет официальные виджеты рейтинга: логотип площадки,
 * пять звёзд её фирменного цвета, цифра и подпись.
 *
 * Логотипы — файлы в public/ (rating-*.svg):
 *   Google Карты и 2ГИС — оригинальные изображения (Wikimedia Commons),
 *   Яндекс — векторная копия знака (красный круг с «Я»).
 *
 * Значения задаются переменными окружения при сборке (NEXT_PUBLIC_*),
 * см. doc/seo-analytics.md. Не настроенный рейтинг скрывается.
 */

type Rating = {
  name: string;
  label: string;
  value: number;
  href?: string;
  logo: string;
  logoClassName: string;
  starColor: string;
};

function readRatings(): Rating[] {
  const sources = [
    {
      name: "Яндекс",
      label: "Рейтинг в Яндексе",
      rating: process.env.NEXT_PUBLIC_RATING_YANDEX?.trim(),
      profile: process.env.NEXT_PUBLIC_PROFILE_YANDEX_URL?.trim(),
      logo: "/rating-yandex.svg",
      logoClassName: "size-9",
      starColor: "#7B3DFF",
    },
    {
      name: "Google",
      label: "Рейтинг в Google",
      rating: process.env.NEXT_PUBLIC_RATING_GOOGLE?.trim(),
      profile: process.env.NEXT_PUBLIC_PROFILE_GOOGLE_URL?.trim(),
      logo: "/rating-google-maps.svg",
      logoClassName: "h-10 w-auto",
      starColor: "#6D4AFF",
    },
    {
      name: "2ГИС",
      label: "Рейтинг в 2ГИС",
      rating: process.env.NEXT_PUBLIC_RATING_2GIS?.trim(),
      profile: process.env.NEXT_PUBLIC_PROFILE_2GIS_URL?.trim(),
      logo: "/rating-2gis.svg",
      logoClassName: "size-9",
      starColor: "#F2994A",
    },
  ];

  const ratings: Rating[] = [];
  for (const { name, label, rating, profile, logo, logoClassName, starColor } of sources) {
    const value = Number(rating?.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0 || value > 5) continue;
    ratings.push({
      name,
      label,
      value,
      ...(profile ? { href: profile } : {}),
      logo,
      logoClassName,
      starColor,
    });
  }
  return ratings;
}

function Stars({ filled, color }: { filled: number; color: string }) {
  return (
    <span className="flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          viewBox="0 0 24 24"
          className="size-[15px]"
          style={{ color: n <= filled ? color : "rgba(120,120,120,0.25)" }}
        >
          <path
            fill="currentColor"
            d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"
          />
        </svg>
      ))}
    </span>
  );
}

export function RatingsStrip() {
  const ratings = readRatings();
  if (ratings.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 1, ease: "easeOut" }}
      className="mt-2 flex flex-col gap-2.5"
      aria-label="Рейтинги студии на картах и в справочниках"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-faint">
        Нам доверяют на площадках
      </p>
      <div className="flex flex-wrap gap-2 sm:gap-2.5">
        {ratings.map((r) => (
          <a
            key={r.name}
            {...(r.href ? { href: r.href, target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={`${r.label}: ${r.value} из 5`}
            className="inline-flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2 card-shadow transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 sm:px-3.5"
          >
            <span className="flex h-10 w-9 shrink-0 items-center justify-center">
              <img src={r.logo} alt="" aria-hidden="true" className={r.logoClassName} />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="flex items-center gap-1.5">
                <Stars filled={Math.round(r.value)} color={r.starColor} />
                <span className="font-display text-lg font-bold leading-none text-foreground">
                  {r.value % 1 === 0 ? r.value : r.value.toFixed(1)}
                </span>
              </span>
              <span className="text-[11px] leading-tight text-muted-foreground sm:text-xs">
                {r.label}
              </span>
            </span>
          </a>
        ))}
      </div>
    </motion.div>
  );
}
