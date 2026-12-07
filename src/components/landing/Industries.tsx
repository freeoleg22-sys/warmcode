"use client";

import {
  BedDouble,
  CalendarCheck,
  CarTaxiFront,
  ConciergeBell,
  CreditCard,
  Globe,
  MessageSquare,
  ShieldCheck,
  SprayCan,
  Stethoscope,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { motion } from "framer-motion";
import { SectionHeading } from "./SectionHeading";

type Industry = {
  icon: LucideIcon;
  title: string;
  desc: string;
  points: string[];
};

const INDUSTRIES: Industry[] = [
  {
    icon: Stethoscope,
    title: "Частные клиники и стоматологии",
    desc: "Пациент выбирает клинику за 30 секунд на сайте. Мы делаем так, чтобы выбор был в вашу пользу, а запись занимала один экран.",
    points: [
      "Онлайн-запись к врачу в 2 клика",
      "ИИ-бот отвечает на вопросы о ценах",
      "Напоминания снижают неявки на 60%",
    ],
  },
  {
    icon: CarTaxiFront,
    title: "Трансфер и пассажирские перевозки",
    desc: "Клиент часто бронирует с телефона, ночью и в спешке. Сайт и бот принимают заказ даже тогда, когда диспетчер спит.",
    points: [
      "Калькулятор тарифов по маршрутам",
      "Заказ в 2 шага и оплата онлайн",
      "Ночные заказы не пропадают",
    ],
  },
  {
    icon: BedDouble,
    title: "Отели, гостевые дома и глэмпинги",
    desc: "Гость решает, где остановиться, листая фото и отзывы. Показываем ваш дом так, чтобы хотелось остаться навсегда.",
    points: [
      "Календарь свободных номеров и брони",
      "MAX: меню, SPA и экскурсии рядом",
      "Атмосферные фото и тур-страницы",
    ],
  },
  {
    icon: SprayCan,
    title: "Клининговые компании",
    desc: "Клиент приценивается к уборке между делом. Калькулятор и заявка в один экран закрывают сделку быстрее конкурентов.",
    points: [
      "Калькулятор услуг по метражу",
      "Онлайн-заявка в один клик",
      "Бот принимает заказы 24/7",
    ],
  },
  {
    icon: ConciergeBell,
    title: "Другие услуги и сервисы",
    desc: "Салоны, автосервисы, репетиторы, доставку и ремонт — любые услуги, где клиенту удобно записаться или заказать онлайн.",
    points: [
      "Сайт под вашу воронку продаж",
      "Запись и оплата онлайн",
      "Интеграции с CRM и таблицами",
    ],
  },
];

const POINT_ICONS = [CalendarCheck, CreditCard, MessageSquare, ShieldCheck, Globe, Wrench];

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

        <div className="grid w-full gap-5 md:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((ind, i) => {
            const Icon = ind.icon;
            return (
              <motion.article
                key={ind.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, delay: (i % 3) * 0.1, ease: "easeOut" }}
                className={`spotlight-card group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 card-shadow ${
                  i === INDUSTRIES.length - 1 ? "md:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex size-12 shrink-0 animate-float items-center justify-center rounded-2xl bg-brand-soft text-brand [animation-duration:7s] group-hover:animate-pulse-heart">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="min-h-[2.7em] font-display text-[15px] font-semibold leading-snug text-foreground">
                    {ind.title}
                  </h3>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">{ind.desc}</p>

                <ul className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
                  {ind.points.map((p, j) => {
                    const PointIcon = POINT_ICONS[(i + j) % POINT_ICONS.length];
                    return (
                      <li key={p} className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
                        <PointIcon className="size-4 shrink-0 text-brand" />
                        {p}
                      </li>
                    );
                  })}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
