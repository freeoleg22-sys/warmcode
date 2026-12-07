"use client";

import { motion } from "framer-motion";
import {
  MonitorOff,
  PhoneOff,
  Repeat,
  TrendingDown,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";

type Pain = {
  icon: LucideIcon;
  title: string;
  desc: string;
  consequence: string;
};

const PAINS: Pain[] = [
  {
    icon: PhoneOff,
    title: "Звонки только в рабочие часы",
    desc: "Клиент хотел записаться в 22:40, но администратор уже ушёл. Утром он записался туда, где ответили сразу.",
    consequence: "Потерянный клиент",
  },
  {
    icon: MonitorOff,
    title: "Сайт «как из 2015 года»",
    desc: "Медленно грузится, не открывается на телефоне и выглядит недоверчиво. Посетитель уходит, не дочитав.",
    consequence: "Плохая репутация",
  },
  {
    icon: Repeat,
    title: "Администратор тонет в рутине",
    desc: "Одни и те же вопросы по ценам, расписанию и условиям — по кругу, каждый день. На важное не остаётся сил.",
    consequence: "Выгорание команды",
  },
  {
    icon: TrendingDown,
    title: "Реклама сливает бюджет",
    desc: "Переходы дорогие, а конверсия в заявку низкая: сайт не убеждает, не прогревает и не собирает контакты.",
    consequence: "Дырявая воронка",
  },
];

export function Pain() {
  return (
    <section className="relative py-20 lg:py-24">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Знакомо?"
          title="Клиенты уже у соседа,"
          accent="а не у вас"
          sub="Каждый день без современного сайта — это упущенные звонки, записи и брони. Вот что мы слышим от владельцев бизнеса чаще всего."
        />

        <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PAINS.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.article
                key={p.title}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.09, ease: "easeOut" }}
                className="spotlight-card group relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-red-400/30 card-shadow"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-red-500/10 text-red-500 transition-transform duration-300 group-hover:scale-110">
                  <Icon className="size-5.5" />
                </span>
                <h3 className="font-display text-[15px] font-semibold leading-snug text-foreground">
                  {p.title}
                </h3>
                <p className="flex-1 text-[13px] leading-relaxed text-muted-foreground">
                  {p.desc}
                </p>
                <span className="mt-1 inline-flex w-fit items-center rounded-full border border-red-500/20 bg-red-500/[0.07] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-red-500/90">
                  {p.consequence}
                </span>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
