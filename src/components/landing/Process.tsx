"use client";

import { motion } from "framer-motion";
import {
  Code2,
  Footprints,
  MessageSquareText,
  PenTool,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";

type Step = {
  num: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  time: string;
};

const STEPS: Step[] = [
  {
    num: "01",
    icon: MessageSquareText,
    title: "Знакомство и расчёт",
    desc: "Созваниваемся 20–30 минут, слушаем ваш бизнес и предлагаем решение. Смета и план — в течение 48 часов.",
    time: "1–2 дня",
  },
  {
    num: "02",
    icon: PenTool,
    title: "Прототип и дизайн",
    desc: "Собираем структуру, рисуем дизайн, пишем тексты. Показываем прогресс каждые 2–3 дня, правим до «вау».",
    time: "5–7 дней",
  },
  {
    num: "03",
    icon: Code2,
    title: "Разработка и интеграции",
    desc: "Верстаем, подключаем MAX, обучаем ИИ-бота на ваших услугах, настраиваем записи, оплату и CRM.",
    time: "5–8 дней",
  },
  {
    num: "04",
    icon: Rocket,
    title: "Запуск и поддержка",
    desc: "Тестируем, запускаем, обучаем вашу команду. Дальше — заботливая поддержка: правки, отчёты, развитие.",
    time: "1 день + всегда",
  },
];

/* Следы, «идущие» по линии процесса — фирменная анимация «Шага за Шагом» */
function Footprint({ delay, className = "" }: { delay: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ animationDelay: delay }}
      className={`pointer-events-none absolute top-[47px] hidden animate-step text-brand/80 lg:block ${className}`}
    >
      <Footprints className="size-5 drop-shadow-[0_0_6px_rgba(234,88,12,0.45)]" />
    </span>
  );
}

export function Process() {
  return (
    <section className="relative py-20 lg:py-28">
      <div className="pointer-events-none absolute -right-24 top-1/3 h-[320px] w-[320px] animate-sun-glow rounded-full bg-orange-500/10 blur-[120px]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Как мы работаем"
          title="От заявки до запуска —"
          accent="шаг за шагом"
          sub="Понятные этапы, честные сроки и никакой бюрократии. Вы всегда знаете, что происходит с проектом прямо сейчас."
        />

        <div className="relative grid w-full gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {/* Соединительная линия: рисуется при появлении в кадре */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1.6, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="pointer-events-none absolute left-0 right-0 top-[52px] hidden h-[3px] origin-left rounded-full bg-gradient-to-r from-brand/5 via-brand/50 to-brand/5 lg:block"
          />
          {/* Пульсирующая точка-«комета» на линии */}
          <motion.span
            aria-hidden="true"
            initial={{ left: "0%", opacity: 0 }}
            whileInView={{ left: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
            className="pointer-events-none absolute top-[49px] hidden size-2.5 rounded-full bg-brand shadow-[0_0_14px_2px_rgba(234,88,12,0.55)] lg:block"
          />
          {/* Следы на линии */}
          <Footprint delay="0s" className="left-[16%]" />
          <Footprint delay="1.2s" className="left-[42%]" />
          <Footprint delay="2.4s" className="left-[68%]" />

          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, delay: i * 0.12, ease: "easeOut" }}
                className="group relative flex flex-col gap-4"
              >
                <div className="relative z-10 flex items-center gap-4">
                  <span className="flex size-14 animate-walk items-center justify-center rounded-2xl border border-brand/25 bg-card text-brand card-shadow transition-colors duration-300 group-hover:bg-gradient-to-br group-hover:from-orange-500 group-hover:to-amber-400 group-hover:text-[#1a130c]">
                    <Icon className="size-6" />
                  </span>
                  <span className="font-display text-3xl font-bold text-faint/60">
                    {step.num}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
                  <span className="mt-3 inline-flex items-center rounded-full border border-brand/25 bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand">
                    {step.time}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
