"use client";

import { motion } from "framer-motion";
import { ExternalLink, Star } from "lucide-react";

/**
 * Рейтинги студии на площадках: Яндекс Карты, Google, 2GIS.
 *
 * Значения задаются переменными окружения при сборке (NEXT_PUBLIC_*) —
 * см. doc/seo-analytics.md. Не настроенный рейтинг скрывается,
 * чтобы на сайте не публиковались фиктивные цифры:
 *   NEXT_PUBLIC_RATING_YANDEX / NEXT_PUBLIC_REVIEWS_YANDEX / NEXT_PUBLIC_PROFILE_YANDEX_URL
 *   NEXT_PUBLIC_RATING_GOOGLE / NEXT_PUBLIC_REVIEWS_GOOGLE / NEXT_PUBLIC_PROFILE_GOOGLE_URL
 *   NEXT_PUBLIC_RATING_2GIS   / NEXT_PUBLIC_REVIEWS_2GIS   / NEXT_PUBLIC_PROFILE_2GIS_URL
 */

type Rating = {
  name: string;
  value: number;
  reviews: string;
  href?: string;
};

function readRatings(): Rating[] {
  /* ВАЖНО: в клиентских компонентах Next инлайнит только прямые обращения
     process.env.NEXT_PUBLIC_* — никаких динамических ключей. */
  const sources = [
    {
      name: "Яндекс Карты",
      rating: process.env.NEXT_PUBLIC_RATING_YANDEX?.trim(),
      reviews: process.env.NEXT_PUBLIC_REVIEWS_YANDEX?.trim(),
      profile: process.env.NEXT_PUBLIC_PROFILE_YANDEX_URL?.trim(),
    },
    {
      name: "Google",
      rating: process.env.NEXT_PUBLIC_RATING_GOOGLE?.trim(),
      reviews: process.env.NEXT_PUBLIC_REVIEWS_GOOGLE?.trim(),
      profile: process.env.NEXT_PUBLIC_PROFILE_GOOGLE_URL?.trim(),
    },
    {
      name: "2GIS",
      rating: process.env.NEXT_PUBLIC_RATING_2GIS?.trim(),
      reviews: process.env.NEXT_PUBLIC_REVIEWS_2GIS?.trim(),
      profile: process.env.NEXT_PUBLIC_PROFILE_2GIS_URL?.trim(),
    },
  ];

  const ratings: Rating[] = [];

  for (const { name, rating, reviews, profile } of sources) {
    const value = Number(rating?.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0 || value > 5) continue;

    const reviewsNum = Number(reviews);
    ratings.push({
      name,
      value,
      reviews: reviews && Number.isFinite(reviewsNum) ? `${reviews} отзывов` : "",
      ...(profile ? { href: profile } : {}),
    });
  }

  return ratings;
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
      <div className="flex flex-wrap gap-2.5">
        {ratings.map((r) => {
          const body = (
            <>
              <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 text-[#1a130c]">
                <Star className="size-4 fill-current" strokeWidth={0} />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-bold leading-tight text-foreground">
                  {r.value.toFixed(1)}
                  <span className="text-[11px] font-medium text-faint"> / 5</span>
                </span>
                <span className="text-[11px] leading-tight text-faint">
                  {r.name}
                  {r.reviews ? ` · ${r.reviews}` : ""}
                </span>
              </span>
              {r.href ? <ExternalLink className="size-3.5 self-center text-faint" /> : null}
            </>
          );

          return r.href ? (
            <a
              key={r.name}
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl border border-border bg-card/80 px-3.5 py-2 card-shadow backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40"
            >
              {body}
            </a>
          ) : (
            <div
              key={r.name}
              className="inline-flex items-center gap-2.5 rounded-xl border border-border bg-card/80 px-3.5 py-2 card-shadow backdrop-blur-sm"
            >
              {body}
            </div>
          );
        })}
      </div>
      <p className="sr-only">
        Рейтинг: {ratings.map((r) => `${r.name} — ${r.value.toFixed(1)} из 5`).join(", ")}.
      </p>
    </motion.div>
  );
}
