"use client";

import {
  BedDouble,
  Bot,
  Building2,
  CarTaxiFront,
  Flame,
  Hammer,
  HeartHandshake,
  Smartphone,
  SprayCan,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

type MarqueeItem = {
  icon: LucideIcon;
  label: string;
};

const ROW_A: MarqueeItem[] = [
  { icon: Stethoscope, label: "Частные клиники" },
  { icon: CarTaxiFront, label: "Трансфер и перевозки" },
  { icon: BedDouble, label: "Гостевой бизнес" },
  { icon: SprayCan, label: "Клининг" },
  { icon: Flame, label: "Бани под ключ" },
  { icon: HeartHandshake, label: "Сферы услуг" },
];

const ROW_B: MarqueeItem[] = [
  { icon: Bot, label: "ИИ чат-боты" },
  { icon: Smartphone, label: "MAX-приложения" },
  { icon: Building2, label: "Корпоративные сайты" },
  { icon: Hammer, label: "Строительство" },
  { icon: Flame, label: "Лендинги от 70 000 ₽" },
  { icon: BedDouble, label: "Глэмпинги и отели" },
];

function Pill({ item }: { item: MarqueeItem }) {
  const Icon = item.icon;
  return (
    <span className="mx-2.5 inline-flex shrink-0 items-center gap-2.5 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-muted-foreground card-shadow">
      <Icon className="size-4 text-brand" />
      {item.label}
    </span>
  );
}

/**
 * Бегущая строка с направлениями бизнеса: две ленты в противоположные
 * стороны, пауза при наведении, плавные затухания по краям.
 */
export function Marquee() {
  const rowA = [...ROW_A, ...ROW_A];
  const rowB = [...ROW_B, ...ROW_B];

  return (
    <section
      aria-label="Направления, с которыми мы работаем"
      className="marquee-hover-pause relative overflow-hidden border-y border-border bg-surface py-7"
    >
      {/* Затухания по краям */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-surface to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-surface to-transparent sm:w-28"
      />

      <div className="flex flex-col gap-4 [transform:rotate(-0.6deg)]">
        <div
          className="marquee-track flex w-max items-center"
          style={{ "--marquee-duration": "36s" } as React.CSSProperties}
        >
          {rowA.map((item, i) => (
            <Pill key={`${item.label}-${i}`} item={item} />
          ))}
        </div>
        <div
          className="marquee-track-rev flex w-max items-center"
          style={{ "--marquee-duration": "44s" } as React.CSSProperties}
        >
          {rowB.map((item, i) => (
            <Pill key={`${item.label}-${i}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
