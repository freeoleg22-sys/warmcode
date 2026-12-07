"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Bell,
  CalendarCheck,
  CarTaxiFront,
  CreditCard,
  MessageSquare,
  Smartphone,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { OPEN_MAX_DEMO_EVENT } from "./MaxWidget";

type Feature = {
  icon: LucideIcon;
  title: string;
  desc: string;
};

const FEATURES: Feature[] = [
  {
    icon: CalendarCheck,
    title: "Онлайн-запись и бронирование",
    desc: "Выбор услуги, врача, номера или авто в удобном календаре. Подтверждения приходят мгновенно.",
  },
  {
    icon: Bell,
    title: "Уведомления и напоминания",
    desc: "Клиент не забудет о приёме: напомним заранее и предложим перенести в один тап.",
  },
  {
    icon: MessageSquare,
    title: "Единый чат с ИИ-ботом",
    desc: "Бот отвечает на вопросы, принимает заказы и передаёт живому менеджеру, когда нужно.",
  },
  {
    icon: CreditCard,
    title: "Оплата внутри приложения",
    desc: "Предоплата за услуги, брони и трансферы — прямо в MAX, без переходов на другие страницы.",
  },
];

const APP_ROWS = [
  { icon: Stethoscope, title: "Запись к врачу", sub: "12 специалистов" },
  { icon: CreditCard, title: "Оплата услуг", sub: "без комиссии" },
  { icon: CarTaxiFront, title: "Вызов трансфера", sub: "подъедет за 10 мин" },
  { icon: BedDouble, title: "Бронь номера", sub: "календарь свободных" },
];

const FLOATING_ICONS = [
  { icon: Stethoscope, className: "-left-6 top-16 sm:-left-10", delay: "0s" },
  { icon: CarTaxiFront, className: "-right-5 top-40 sm:-right-9", delay: "1.4s" },
  { icon: BedDouble, className: "-left-4 bottom-24 sm:-left-8", delay: "2.6s" },
];

export function MaxSection() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-28">
      <div className="pointer-events-none absolute -left-32 top-1/4 h-[420px] w-[420px] animate-sun-glow rounded-full bg-orange-500/10 blur-[130px]" />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        {/* Текст и преимущества */}
        <div className="flex flex-col items-start gap-9">
          <SectionHeading
            align="left"
            eyebrow="Мини-приложение MAX"
            title="Ваш бизнес —"
            accent="в кармане у клиента"
            sub="MAX — мессенджер с сотнями миллионов пользователей. Мы создаём мини-приложения прямо внутри него: клиенту не нужно ничего скачивать — ваш салон, клиника или трансфер всегда в двух касаниях."
          />

          <div className="grid w-full gap-4 sm:grid-cols-2">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
                  className="group flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 card-shadow"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand transition-transform duration-300 group-hover:scale-110">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="font-display text-sm font-semibold leading-snug text-foreground">
                    {f.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-muted-foreground">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Макет телефона */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative mx-auto w-fit"
        >
          {/* Вращающиеся лучи за телефоном */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[420px] -translate-x-1/2 -translate-y-1/2 animate-rays rounded-full opacity-25 blur-[2px]"
          >
            <div className="sun-rays size-full rounded-full" />
          </div>

          {/* Плавающие иконки-пузырьки */}
          {FLOATING_ICONS.map((f, i) => {
            const Icon = f.icon;
            return (
              <span
                key={i}
                aria-hidden="true"
                style={{ animationDelay: f.delay }}
                className={`absolute z-10 flex size-11 animate-float items-center justify-center rounded-2xl border border-border bg-card text-brand card-shadow ${f.className}`}
              >
                <Icon className="size-5" />
              </span>
            );
          })}

          <div className="w-[290px] rounded-[2.4rem] border border-border bg-card-soft p-2.5 shadow-2xl">
            <div className="relative overflow-hidden rounded-[1.9rem] bg-card">
              {/* Чёлка */}
              <div className="flex h-7 items-center justify-center bg-surface">
                <span className="h-1.5 w-20 rounded-full bg-border" />
              </div>

              {/* Шапка приложения */}
              <div className="relative flex items-center gap-3 bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 px-4 pb-4 pt-2">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-black/25 text-white">
                  <Smartphone className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-display text-sm font-bold text-[#1a130c]">
                    Клиника «Солнце»
                  </p>
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold text-[#1a130c]/75">
                    <span className="size-1.5 animate-pulse-heart rounded-full bg-emerald-600" />
                    мини-апп · онлайн
                  </p>
                </div>
              </div>

              {/* Меню приложения */}
              <div className="space-y-2 bg-card px-3 py-3">
                {APP_ROWS.map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.title}
                      className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-card-soft p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/35"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand transition-transform duration-200 group-hover:scale-110">
                        <Icon className="size-5" />
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">{row.title}</p>
                        <p className="text-[11px] text-faint">{row.sub}</p>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-faint transition-colors group-hover:text-brand" />
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent(OPEN_MAX_DEMO_EVENT))
                  }
                  className="mt-1 h-11 w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 text-sm font-bold text-[#1a130c] shadow-lg shadow-orange-500/25 transition-transform hover:scale-[1.02]"
                >
                  Открыть демо
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 max-w-[290px] text-center text-xs leading-relaxed text-faint">
            Так выглядит мини-приложение вашего бизнеса в MAX.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
