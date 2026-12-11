"use client";

import {
  BedDouble,
  CarTaxiFront,
  ConciergeBell,
  SprayCan,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { motion } from "framer-motion";
import { SectionHeading } from "./SectionHeading";

type Industry = {
  icon: LucideIcon;
  title: string;
  desc: string;
  /** Тёплый цвет карточки: фон и акцент */
  tint: string;
  accent: string;
};

const INDUSTRIES: Industry[] = [
  {
    icon: Stethoscope,
    title: "Частные клиники и стоматологии",
    desc: "Пациент выбирает клинику за 30 секунд на сайте. Запись занимает один экран.",
    tint: "#FFEFE0",
    accent: "#EA580C",
  },
  {
    icon: CarTaxiFront,
    title: "Трансфер и пассажирские перевозки",
    desc: "Сайт и бот принимают заказ даже тогда, когда диспетчер спит.",
    tint: "#FFF2D9",
    accent: "#D97706",
  },
  {
    icon: BedDouble,
    title: "Отели, гостевые дома и глэмпинги",
    desc: "Показываем ваш дом так, чтобы хотелось остаться навсегда.",
    tint: "#FFE9E9",
    accent: "#DC2626",
  },
  {
    icon: SprayCan,
    title: "Клининговые компании",
    desc: "Калькулятор и заявка в один экран закрывают сделку быстрее конкурентов.",
    tint: "#FFF0F3",
    accent: "#DB2777",
  },
  {
    icon: ConciergeBell,
    title: "Другие услуги и сервисы",
    desc: "Салоны, автосервисы, репетиторы и доставка — всё, где клиент записывается онлайн.",
    tint: "#EDF7EE",
    accent: "#16A34A",
  },
];

export function Industries() {
  return (
    <section id="industries" className="relative overflow-hidden bg-surface py-20 lg:py-28">
      <div className="pointer-events-none absolute -right-32 bottom-1/4 h-[380px] w-[380px] animate-sun-glow rounded-full bg-amber-500/10 blur-[130px]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Кому мы помогаем"
          title="Знаем вашу отрасль"
          accent="изнутри"
          sub="Мы делаем не «сайты вообще», а решения под реальные задачи вашего бизнеса — с его терминами, потоками клиентов и тонкостями."
        />
      </div>

      {/* Мобильные: карточки в одну строку со скроллом. Десктоп: ровная сетка 3×2 */}
      <div className="relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="no-scrollbar mx-auto flex w-full snap-x snap-mandatory gap-5 overflow-x-auto px-4 py-3 sm:px-6 lg:max-w-6xl lg:snap-none lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-8 lg:py-4"
        >
          {INDUSTRIES.map((ind, i) => {
            const Icon = ind.icon;
            return (
              <article
                key={ind.title}
                style={{ backgroundColor: ind.tint, animationDelay: `${i * 0.08}s` }}
                className="reveal group flex w-[300px] shrink-0 snap-center flex-col gap-3.5 rounded-3xl border border-white/60 p-6 shadow-[0_10px_30px_rgba(120,60,10,0.10)] transition-transform duration-300 hover:-translate-y-1.5 sm:w-[330px] lg:w-auto"
              >
                <span
                  style={{ color: ind.accent, backgroundColor: "rgba(255,255,255,0.65)" }}
                  className="flex size-12 items-center justify-center rounded-2xl"
                >
                  <Icon className="size-6" />
                </span>
                <h3 className="font-display text-[15px] font-semibold leading-snug text-[#241C15]">
                  {ind.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#5F5347]">{ind.desc}</p>
                <span
                  style={{ color: ind.accent }}
                  className="mt-auto inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider opacity-80"
                >
                  {`0${i + 1}`.slice(-2)} · под ключ
                </span>
              </article>
            );
          })}

          {/* Замыкающая карточка-призыв */}
          <a
            href="#contacts"
            className="reveal group flex w-[300px] shrink-0 snap-center flex-col items-start justify-center gap-4 rounded-3xl border border-brand/30 bg-gradient-to-br from-brand-soft via-card to-card-soft p-6 shadow-[0_10px_30px_rgba(120,60,10,0.12)] transition-transform duration-300 hover:-translate-y-1.5 sm:w-[330px] lg:w-auto"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-[#1a130c]">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="M12 5l7 7-7 7" />
              </svg>
            </span>
            <p className="font-display text-base font-bold leading-snug text-foreground">
              Ваша отрасль — следующая?
            </p>
            <span className="text-sm text-muted-foreground">
              Обсудим задачу и посчитаем за 48 часов
            </span>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-card px-3.5 py-1.5 text-xs font-bold text-brand transition-transform duration-200 group-hover:translate-x-1">
              Оставить заявку <span aria-hidden="true">→</span>
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
