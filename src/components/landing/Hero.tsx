"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView, useMotionValue } from "framer-motion";
import { ArrowRight, ChevronDown, Flame, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WordReveal } from "./anim/WordReveal";
import { Magnetic } from "./anim/Magnetic";
import { RatingsStrip } from "./RatingsStrip";

/* Анимированный счётчик: число «докручивается» при появлении в кадре */
function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1200;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

const STATS = [
  { value: 25, suffix: "", label: "лет опыта в вебе" },
  { value: 60, suffix: "+", label: "проектов запущено" },
  { value: 48, suffix: " ч", label: "до сметы после брифа" },
];

const CODE_LINES = [
  "// конфиг студии",
  "const студия = {",
  "  название: 'Тёплый Код',",
  "  город: 'Барнаул',",
  "  клиенты: [",
  "    'клиники', 'трансфер',",
  "    'отели', 'клининг'",
  "  ],",
  "  стек: ['сайты', 'MAX', 'ИИ-боты'],",
  "  греет() { return 'ваш бизнес' }",
  "};",
];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  /* Параллакс: визуальная колонка и свечения двигаются с разной скоростью. */
  const yVisual = useMotionValue(0);
  const yText = useMotionValue(0);
  const opacityGlow = useMotionValue(1);
  const [range, setRange] = useState({ top: 0, span: 1 });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const span = Math.max(1, rect.height);
      setRange({ top, span });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const p = Math.min(1, Math.max(0, (window.scrollY - range.top) / range.span));
      yVisual.set(p * 64);
      yText.set(p * 28);
      opacityGlow.set(1 - Math.min(1, p / 0.7) * 0.75);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [range, yVisual, yText, opacityGlow]);

  return (
    <section id="top" ref={sectionRef} className="relative overflow-hidden">
      {/* Живая дрейфующая сетка — современный фон */}
      <div
        aria-hidden="true"
        className="anim-grid-bg pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-90"
      />

      {/* Тёплое солнечное свечение — пульсирует */}
      <motion.div style={{ opacity: opacityGlow }} className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 animate-sun-glow rounded-full bg-orange-500/15 blur-[140px]" />
        <div className="absolute -right-40 top-40 h-[380px] w-[380px] animate-sun-glow rounded-full bg-amber-400/12 blur-[120px] [animation-delay:1.3s]" />
        <div className="absolute -left-44 top-64 h-[340px] w-[340px] animate-sun-glow rounded-full bg-rose-400/10 blur-[120px] [animation-delay:2.2s]" />
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand/25 to-transparent" />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-28 lg:pt-24">
        <motion.div
          style={{ y: yText }}
          className="flex flex-col items-start gap-7"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-4 py-1.5 text-xs font-semibold text-brand"
          >
            <Sparkles className="size-3.5 animate-pulse-heart" />
            Сайты · MAX · ИИ-боты — Барнаул
          </motion.span>

          <WordReveal
            as="h1"
            text="Сайты, которые любят клиентов"
            accent="и приносят заказы"
            delay={0.15}
            className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem]"
          />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: "easeOut" }}
            className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Разрабатываем сайты, мини-приложения MAX и ИИ чат-ботов для клиник,
            трансфера, гостеприимства, клининга и сервисного бизнеса.
            Под ключ, по договору — из Барнаула по всей России.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7, ease: "easeOut" }}
            className="flex flex-wrap items-center gap-4"
          >
            <Magnetic strength={0.3}>
              <Button
                asChild
                size="lg"
                className="h-12 bg-gradient-to-r from-orange-500 to-amber-400 px-7 text-base font-bold text-[#1a130c] shadow-xl shadow-orange-500/30 transition-transform hover:scale-[1.02] hover:from-orange-400 hover:to-amber-300"
              >
                <Link href="#contacts">
                  <Flame className="size-5" />
                  Оставить заявку
                </Link>
              </Button>
            </Magnetic>
            <Magnetic strength={0.22}>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="h-12 border border-border px-7 text-base font-semibold text-foreground transition-colors hover:bg-card-soft hover:text-brand"
              >
                <Link href="#works">
                  Смотреть проекты
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </Magnetic>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.65, delay: 0.85, ease: "easeOut" }}
            className="mt-2 grid w-full max-w-lg grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card/70 card-shadow backdrop-blur-sm"
          >
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-1 px-3 py-4 text-center">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-2xl font-bold text-brand">
                  <CountUp value={s.value} suffix={s.suffix} />
                </dd>
                <dd className="text-[11px] leading-tight text-faint">{s.label}</dd>
              </div>
            ))}
          </motion.dl>

          {/* Рейтинги на площадках: Яндекс Карты, Google, 2GIS (задаются в .env) */}
          <RatingsStrip />
        </motion.div>

        {/* Декоративный код-редактор с «солнечными лучами» */}
        <motion.div
          style={{ y: yVisual }}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="relative"
        >
          {/* Вращающиеся лучи вокруг редактора */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[460px] max-w-full -translate-x-1/2 -translate-y-1/2 animate-rays rounded-full opacity-30 blur-[3px]"
          >
            <div className="sun-rays size-full rounded-full" />
          </div>
          {/* Ядро солнца */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[300px] max-w-full -translate-x-1/2 -translate-y-1/2 animate-sun-glow rounded-full bg-orange-400/20 blur-3xl"
          />

          <div className="relative overflow-hidden rounded-2xl border border-border bg-[#181310] shadow-2xl">
            <div className="flex items-center gap-2 border-b border-white/5 bg-[#14100c] px-4 py-3">
              <span className="size-3 rounded-full bg-[#ff5f57]" />
              <span className="size-3 rounded-full bg-[#febc2e]" />
              <span className="size-3 rounded-full bg-[#37c840]" />
              <span className="ml-3 rounded-md bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-stone-500">
                warm-code.studio/config.js
              </span>
            </div>

            <div className="min-h-[286px] space-y-1.5 p-5 font-mono text-[12.5px] leading-normal sm:text-[13px]">
              {CODE_LINES.map((line, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.35 + i * 0.09 }}
                  className={
                    line.startsWith("//")
                      ? "text-stone-500"
                      : line.includes("греет") || line.includes("const")
                        ? "text-amber-300"
                        : "text-stone-300"
                  }
                >
                  {line}
                </motion.p>
              ))}
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 + CODE_LINES.length * 0.09 }}
                className="mt-1 inline-block h-4 w-2 animate-caret-blink bg-amber-300 align-middle"
              />
            </div>
          </div>

          {/* Плавающие карточки-эффекты */}
          <div className="absolute -bottom-5 -left-3 flex animate-float items-center gap-2.5 rounded-2xl border border-brand/25 bg-card-soft px-4 py-3 card-shadow sm:-left-8">
            <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <TrendingUp className="size-4.5" />
            </span>
            <div>
              <p className="text-sm font-bold text-foreground">+63% заявок</p>
              <p className="text-[11px] text-faint">в первый месяц после запуска</p>
            </div>
          </div>

          <div className="absolute -top-5 -right-2 flex animate-float items-center gap-2 rounded-2xl border border-brand/25 bg-card-soft px-4 py-2.5 card-shadow [animation-delay:2s] [animation-duration:7s]">
            <Flame className="size-4 text-orange-500" />
            <p className="text-xs font-semibold text-foreground">36.6°C — тёплый код</p>
          </div>
        </motion.div>
      </div>

      {/* Индикатор «листайте вниз» */}
      <motion.a
        href="#works"
        aria-label="Листайте вниз, к проектам"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-faint transition-colors hover:text-brand lg:flex"
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.22em]">Листайте</span>
        <ChevronDown className="size-4 animate-scroll-hint" />
      </motion.a>
    </section>
  );
}
