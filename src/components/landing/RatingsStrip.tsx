"use client";

import { motion } from "framer-motion";

/**
 * Рейтинги студии на площадках — Яндекс Карты, Google, 2GIS.
 * Дизайн: логотип площадки + 5 звёзд + цифра рейтинга
 * («Рейтинг в Яндексе» и т.д.).
 *
 * Значения задаются переменными окружения при сборке (NEXT_PUBLIC_*) —
 * см. doc/seo-analytics.md. Не настроенный рейтинг скрывается,
 * чтобы на сайте не публиковались фиктивные цифры:
 *   NEXT_PUBLIC_RATING_YANDEX / NEXT_PUBLIC_PROFILE_YANDEX_URL
 *   NEXT_PUBLIC_RATING_GOOGLE / NEXT_PUBLIC_PROFILE_GOOGLE_URL
 *   NEXT_PUBLIC_RATING_2GIS   / NEXT_PUBLIC_PROFILE_2GIS_URL
 */

type Rating = {
  name: string;
  label: string;
  value: number;
  href?: string;
  logo: React.ReactNode;
};

/* ---------- Логотипы площадок (инлайновые SVG) ---------- */

function YandexLogo() {
  return (
    <svg viewBox="0 0 36 36" className="size-full" aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="#FC3F1D" />
      <text
        x="18"
        y="26"
        textAnchor="middle"
        fill="#fff"
        fontSize="19"
        fontWeight="700"
        fontFamily="Arial, Helvetica, sans-serif"
      >
        Я
      </text>
    </svg>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 36 36" className="size-full" aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="#fff" />
      {/* Булавка Google Карт: зелёная левая половина, синяя правая, жёлтый низ, красная точка */}
      <defs>
        <clipPath id="gm-pin-clip">
          <path d="M18 4.5c-5 0-9 3.9-9 8.8 0 6.9 9 17.2 9 17.2s9-10.3 9-17.2c0-4.9-4-8.8-9-8.8z" />
        </clipPath>
      </defs>
      <g clipPath="url(#gm-pin-clip)">
        <rect x="18" y="2" width="18" height="32" fill="#4285F4" />
        <rect x="0" y="2" width="18" height="32" fill="#34A853" />
        <path d="M4 22 L18 34 L4 34 Z" fill="#FBBC04" />
        <path d="M32 22 L18 34 L32 34 Z" fill="#EA4335" opacity="0" />
        <circle cx="18" cy="13.3" r="4.2" fill="#EA4335" />
      </g>
      {/* Белая обводка булавки */}
      <path
        d="M18 4.5c-5 0-9 3.9-9 8.8 0 6.9 9 17.2 9 17.2s9-10.3 9-17.2c0-4.9-4-8.8-9-8.8z"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function TwoGisLogo() {
  return (
    <svg viewBox="0 0 36 36" className="size-full" aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="#0BA02C" />
      {/* Белая капля с синей сердцевиной */}
      <path
        d="M18 6.5c4.4 0 8 3.5 8 7.9 0 6-8 15.1-8 15.1s-8-9.1-8-15.1c0-4.4 3.6-7.9 8-7.9z"
        fill="#fff"
      />
      <path
        d="M18 10.5c2.9 0 5.2 2.3 5.2 5.2 0 4-5.2 10-5.2 10s-5.2-6-5.2-10c0-2.9 2.3-5.2 5.2-5.2z"
        fill="#1B63D8"
      />
    </svg>
  );
}

/* ---------- Чтение значений из .env (прямые обращения — инлайн при сборке) ---------- */

function readRatings(): Rating[] {
  const sources = [
    {
      name: "Яндекс",
      label: "Рейтинг в Яндексе",
      rating: process.env.NEXT_PUBLIC_RATING_YANDEX?.trim(),
      profile: process.env.NEXT_PUBLIC_PROFILE_YANDEX_URL?.trim(),
      logo: <YandexLogo />,
    },
    {
      name: "Google",
      label: "Рейтинг в Google",
      rating: process.env.NEXT_PUBLIC_RATING_GOOGLE?.trim(),
      profile: process.env.NEXT_PUBLIC_PROFILE_GOOGLE_URL?.trim(),
      logo: <GoogleLogo />,
    },
    {
      name: "2GIS",
      label: "Рейтинг в 2ГИС",
      rating: process.env.NEXT_PUBLIC_RATING_2GIS?.trim(),
      profile: process.env.NEXT_PUBLIC_PROFILE_2GIS_URL?.trim(),
      logo: <TwoGisLogo />,
    },
  ];

  const ratings: Rating[] = [];

  for (const { name, label, rating, profile, logo } of sources) {
    const value = Number(rating?.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0 || value > 5) continue;
    ratings.push({
      name,
      label,
      value,
      ...(profile ? { href: profile } : {}),
      logo,
    });
  }

  return ratings;
}

/* Звёзды: закрашено round(rating) из 5 */
function Stars({ filled }: { filled: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          viewBox="0 0 24 24"
          className={`size-3.5 sm:size-4 ${n <= filled ? "fill-orange-500" : "fill-orange-200"}`}
        >
          <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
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
      <div className="flex flex-wrap gap-2 sm:gap-3">
        {ratings.map((r) => {
          const filled = Math.round(r.value);
          const body = (
            <>
              <span className="size-9 shrink-0 sm:size-10">{r.logo}</span>
              <span className="flex flex-col gap-1">
                <span className="flex items-center gap-2">
                  <Stars filled={filled} />
                  <span className="font-display text-lg font-bold leading-none text-foreground sm:text-xl">
                    {r.value % 1 === 0 ? r.value : r.value.toFixed(1)}
                  </span>
                </span>
                <span className="text-[11px] leading-tight text-muted-foreground sm:text-xs">
                  {r.label}
                </span>
              </span>
            </>
          );

          return r.href ? (
            <a
              key={r.name}
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 card-shadow transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 sm:px-4"
            >
              {body}
            </a>
          ) : (
            <div
              key={r.name}
              className="inline-flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 card-shadow sm:px-4"
            >
              {body}
            </div>
          );
        })}
      </div>
      <p className="sr-only">
        Рейтинг: {ratings.map((r) => `${r.label} — ${r.value.toFixed(1)} из 5`).join(", ")}.
      </p>
    </motion.div>
  );
}
