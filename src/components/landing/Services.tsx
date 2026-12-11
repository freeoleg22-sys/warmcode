"use client";

import Link from "next/link";
import {
  BarChart3,
  Bot,
  Building2,
  Database,
  HeartHandshake,
  Newspaper,
  Rocket,
  Smartphone,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { GlowCard } from "./anim/GlowCard";

type Service = {
  id: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  price: string;
  tags: string[];
};

const SERVICES: Service[] = [
  {
    id: "service-landing",
    icon: Rocket,
    title: "Лендинги и промо-сайты",
    desc: "Одностраничный сайт под рекламу, продукт или услугу: цепляет с первого экрана и превращает посетителей в заявки.",
    price: "от 70 000 ₽",
    tags: ["До 7 блоков", "Аналитика", "Скорость 90+"],
  },
  {
    id: "service-corp",
    icon: Building2,
    title: "Корпоративные сайты и каталоги",
    desc: "Многостраничный сайт с каталогом услуг, страницами команды и отзывов. CMS — редактируете всё сами, без программиста.",
    price: "от 120 000 ₽",
    tags: ["CMS", "SEO-база", "Интеграции"],
  },
  {
    id: "service-max",
    icon: Smartphone,
    title: "Мини-приложения MAX",
    desc: "Ваш бизнес внутри мессенджера MAX: витрина, запись и оплата. Подключаем к сайту и базе клиентов — заявки и уведомления приходят мгновенно.",
    price: "от 45 000 ₽",
    tags: ["MAX", "Витрина", "Оплата", "Подключение"],
  },
  {
    id: "service-crm",
    icon: Database,
    title: "Мини-CRM и личный кабинет",
    desc: "Единая база клиентов и личный кабинет: заявки, расписания, переписка, рассылки и онлайн-оплаты. Свои политики конфиденциальности и обработки персональных данных.",
    price: "в тарифе «Бизнес»",
    tags: ["База клиентов", "Рассылки", "Оплаты"],
  },
  {
    id: "service-bots",
    icon: Bot,
    title: "ИИ чат-боты",
    desc: "Умный ассистент на сайте и в мессенджерах: отвечает 24/7, записывает клиентов и передаёт сложное живому менеджеру.",
    price: "от 35 000 ₽",
    tags: ["24/7", "GPT-класс", "CRM"],
  },
  {
    id: "service-seo",
    icon: BarChart3,
    title: "SEO и аналитика",
    desc: "Яндекс.Метрика, GA4 и 2GIS: верификация, цели и конверсии. Отзывы с Яндекс Карт и 2GIS, рейтинги на главной — сайт продаёт сам себя.",
    price: "от 25 000 ₽",
    tags: ["Метрика", "GA4", "Отзывы"],
  },
  {
    id: "service-integrations",
    icon: Workflow,
    title: "Интеграции и автоматизация",
    desc: "Связываем сайт, MAX, базу данных и таблицы в единый контур. Рутину забирают роботы — команда занимается главным.",
    price: "от 25 000 ₽",
    tags: ["БД MySQL", "1С", "Таблицы"],
  },
  {
    id: "service-content",
    icon: Newspaper,
    title: "Автопостинг статей и рассылки MAX",
    desc: "Сайт на автопилоте: статьи публикуются по расписанию, рассылки уходят клиентам в MAX, аналитика показывает, что привело заказ. Самопродающий сайт без ручной рутины.",
    price: "от 30 000 ₽",
    tags: ["Статьи", "Рассылки MAX", "Аналитика"],
  },
  {
    id: "service-care",
    icon: HeartHandshake,
    title: "Поддержка и развитие",
    desc: "Заботимся о сайте после запуска: правки, мониторинг, бэкапы и ежемесячные отчёты с цифрами роста.",
    price: "от 15 000 ₽/мес",
    tags: ["Правки", "Отчёты", "Приоритет"],
  },
];

export function Services() {
  return (
    <section id="services" className="relative overflow-hidden bg-surface py-20 lg:py-28">
      <div className="pointer-events-none absolute left-0 top-1/3 h-[360px] w-[360px] animate-sun-glow rounded-full bg-orange-500/10 blur-[120px]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Что мы делаем"
          title="Всё для роста бизнеса —"
          accent="в одних руках"
          sub="От первой идеи до ежедневной поддержки. Не нужно искать пять разных подрядчиков — мы закрываем весь цикл: сайт, MAX-приложение, ИИ-бот и интеграции."
        />

        <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => {
            const Icon = s.icon;
            return (
              <GlowCard key={s.id} tilt={6} delay={(i % 3) * 0.08} className="h-full">
                <article
                  id={s.id}
                  className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 card-shadow"
                >
                  <div className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand transition-all duration-300 group-hover:animate-walk group-hover:bg-gradient-to-br group-hover:from-orange-500 group-hover:to-amber-400 group-hover:text-[#1a130c]">
                    <Icon className="size-6" />
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {s.desc}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {s.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-border bg-card-soft px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors group-hover:border-brand/25"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <span className="font-display text-base font-bold text-brand">{s.price}</span>
                    <Link
                      href="#contacts"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-brand"
                    >
                      Обсудить
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              </GlowCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
