"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "./SectionHeading";
import { Magnetic } from "./anim/Magnetic";

type Plan = {
  name: string;
  subtitle: string;
  price: string;
  priceSuffix?: string;
  priceNote: string;
  term: string;
  features: string[];
  popular?: boolean;
};

const PLANS: Plan[] = [
  {
    name: "Старт",
    subtitle: "Лендинг + мини-приложение MAX с подключением",
    price: "от 70 000 ₽",
    priceNote: "разово · фиксируем в договоре",
    term: "7–10 дней",
    features: [
      "Продающий лендинг (до 7 блоков)",
      "Мини-приложение для мессенджера MAX + подключение",
      "Адаптив для всех устройств",
      "Формы заявок + аналитика",
      "Базовый ИИ чат-бот (FAQ + заявки)",
      "Запуск и базовое SEO",
    ],
  },
  {
    name: "Бизнес",
    subtitle: "Сайт + MAX + личный кабинет и мини-CRM",
    price: "от 140 000 ₽",
    priceNote: "разово · поэтапная оплата",
    term: "2–3 недели",
    popular: true,
    features: [
      "Многостраничный сайт с каталогом услуг",
      "Мини-приложение MAX с записью и бронью",
      "Личный кабинет — своя мини-CRM: рассылки, переписка, оплаты",
      "Единая база клиентов: заявки, расписания, пользователи",
      "Аналитика и отчёты по заявкам и выручке",
      "Политики конфиденциальности и обработки персональных данных",
      "Продвинутый ИИ чат-бот (GPT-класс)",
      "Обучение команды + 1 месяц поддержки",
    ],
  },
  {
    name: "Забота",
    subtitle: "Развитие и поддержка после запуска",
    price: "от 15 000 ₽",
    priceSuffix: "/мес",
    priceNote: "подписка · пауза в любой момент",
    term: "ежемесячно",
    features: [
      "Неограниченные мелкие правки",
      "Мониторинг и бэкапы 24/7",
      "До 4 часов доработок в месяц",
      "Обучение бота новым услугам",
      "Развитие мини-CRM и новые интеграции",
      "Приоритетная реакция за 2 часа",
    ],
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative overflow-hidden bg-surface py-20 lg:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-[340px] w-[340px] animate-sun-glow rounded-full bg-orange-500/10 blur-[120px]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Тарифы"
          title="Честные цены,"
          accent="без сюрпризов"
          sub="Стоимость фиксируем в договоре до начала работ. Оплата по этапам, возможна рассрочка. Нужен нестандартный проект — посчитаем индивидуально."
        />

        <div className="grid w-full items-stretch gap-6 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.article
              key={plan.name}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, delay: i * 0.1, ease: "easeOut" }}
              className={`spotlight-card relative flex flex-col rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 ${
                plan.popular
                  ? "anim-border-glow border-transparent bg-gradient-to-b from-brand-soft to-card brand-shadow"
                  : "border-border bg-card card-shadow hover:border-brand/30"
              }`}
            >
              {plan.popular ? (
                <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-orange-500 to-amber-400 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1a130c] shadow-lg shadow-orange-500/30">
                  <Flame className="size-3.5 animate-pulse-heart" />
                  Выбор клиентов
                </span>
              ) : null}

              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-foreground">{plan.name}</h3>
                <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-faint">
                  {plan.term}
                </span>
              </div>
              <p className="mt-1.5 min-h-10 text-sm text-muted-foreground">{plan.subtitle}</p>

              <div className="mt-6">
                <p
                  className={`whitespace-nowrap font-display text-[1.65rem] font-bold leading-none sm:text-4xl ${
                    plan.popular ? "shimmer-text" : "text-brand"
                  }`}
                >
                  {plan.price}
                  {plan.priceSuffix ? (
                    <span className="text-base font-semibold text-faint">{plan.priceSuffix}</span>
                  ) : null}
                </p>
                <p className="mt-1.5 text-xs text-faint">{plan.priceNote}</p>
              </div>

              <ul className="mt-7 flex flex-1 flex-col gap-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-foreground/85">
                    <span
                      className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${
                        plan.popular
                          ? "bg-brand-soft text-brand"
                          : "bg-card-soft text-brand"
                      }`}
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              {plan.popular ? (
                <Magnetic strength={0.18} className="mt-8 block w-full">
                  <Button
                    asChild
                    className="w-full font-semibold bg-gradient-to-r from-orange-500 to-amber-400 text-[#1a130c] shadow-lg shadow-orange-500/25 hover:from-orange-400 hover:to-amber-300"
                  >
                    <Link href="#contacts">Обсудить «Бизнес»</Link>
                  </Button>
                </Magnetic>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="mt-8 w-full font-semibold border-border bg-transparent text-foreground hover:bg-card-soft hover:text-brand"
                >
                  <Link href="#contacts">Выбрать «{plan.name}»</Link>
                </Button>
              )}
            </motion.article>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl text-center text-sm leading-relaxed text-faint"
        >
          Мини-приложения MAX — от 45 000 ₽, ИИ чат-боты — от 35 000 ₽, интеграции — от 25 000 ₽.
          Точная смета — в течение 48 часов после брифа.
        </motion.p>
      </div>
    </section>
  );
}
