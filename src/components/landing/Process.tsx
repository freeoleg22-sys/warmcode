"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Code2,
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

/* Мини-салют: частички разлетаются, когда ракета пролетела этап */
function MiniFirework({ flash }: { flash: boolean }) {
  if (!flash) return null;
  return (
    <span aria-hidden="true" className="firework pointer-events-none absolute inset-0">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <i
          key={deg}
          className="firework-dot"
          style={{ ["--fw-deg" as string]: `${deg}deg` }}
        />
      ))}
    </span>
  );
}

export function Process() {
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  /* Прогресс прокрутки секции: 0 — ракета слева, 1 — пролетела все этапы */
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 78%", "end 60%"],
  });
  const rocketLeft = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const rocketOpacity = useTransform(scrollYProgress, [0, 0.04, 1], [0, 1, 1]);
  const trailScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  /* Ракета «зажигает» этап, когда пролетает его позицию */
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const index = Math.min(STEPS.length - 1, Math.floor(v * STEPS.length + 0.25));
    setActive((prev) => (prev === index ? prev : index));
  });

  return (
    <section className="relative py-20 lg:py-28">
      <div className="pointer-events-none absolute -right-24 top-1/3 h-[320px] w-[320px] animate-sun-glow rounded-full bg-orange-500/10 blur-[120px]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Как мы работаем"
          title="От заявки до запуска —"
          accent="полётом ракеты"
          sub="Понятные этапы, честные сроки и никакой бюрократии. Ракета пролетает этапы по мере прокрутки — каждый вспыхивает маленьким салютом."
        />

        {/* Рельс с ракетой (только десктоп) */}
        <div ref={railRef} className="relative grid w-full gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-[52px] hidden h-[3px] rounded-full bg-border/80 lg:block"
          >
            {/* След ракеты */}
            <motion.span
              style={{ scaleX: trailScale }}
              className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-brand/10 via-brand to-brand/10"
            />
            {/* Ракета летит слева направо */}
            <motion.span
              style={{ left: rocketLeft, opacity: rocketOpacity, x: "-50%" }}
              className="absolute top-1/2 -translate-y-1/2"
            >
              <span className="relative flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-[#1a130c] shadow-[0_0_24px_rgba(249,115,22,0.55)]">
                <span
                  aria-hidden="true"
                  className="absolute -left-3 top-1/2 h-[3px] w-5 -translate-y-1/2 rounded-full bg-gradient-to-l from-orange-400 to-transparent"
                />
                <Rocket className="size-6 -rotate-12" />
              </span>
            </motion.span>
          </div>

          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const flash = active >= i;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
                className={`group relative flex flex-col gap-4 lg:transition-transform lg:duration-300 ${
                  flash ? "lg:-translate-y-1" : ""
                }`}
              >
                <div className="relative z-10 flex items-center gap-4">
                  {/* Мини-салют над этапом */}
                  <span className="relative">
                    <MiniFirework flash={flash} />
                    <span
                      className={`flex size-14 items-center justify-center rounded-2xl border transition-all duration-500 ${
                        flash
                          ? "border-brand bg-gradient-to-br from-orange-500 to-amber-400 text-[#1a130c] shadow-[0_0_24px_rgba(249,115,22,0.5)]"
                          : "border-brand/25 bg-card text-brand card-shadow"
                      }`}
                    >
                      <Icon className="size-6" />
                    </span>
                  </span>
                  <span
                    className={`font-display text-3xl font-bold transition-colors duration-500 ${
                      flash ? "text-brand" : "text-faint/60"
                    }`}
                  >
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
