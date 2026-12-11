"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BarChart3,
  ExternalLink,
  FileCheck2,
  MapPin,
  MessageSquareHeart,
  Share2,
  Star,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";

/**
 * Секция «SEO и аналитика»: сайт продвигает сам себя.
 * Показываем, что подключаем к каждому проекту — и делаем это
 * на самом лендинге (см. вкладку SEO в doc/seo-analytics.md).
 */

const SEO_ITEMS = [
  {
    icon: MapPin,
    title: "2ГИС и Яндекс Карты",
    desc: "Карточка организации и выбор карты прямо на сайте: клиент открывает вас там, где ему удобно.",
  },
  {
    icon: BarChart3,
    title: "Яндекс.Метрика",
    desc: "Вебвизор, цели и конверсии: видно, откуда приходят заявки и что смотрят перед звонком.",
  },
  {
    icon: Star,
    title: "Рейтинги",
    desc: "Бейджи с настоящими логотипами Яндекса, Google и 2ГИС на первом экране — доверие с первой секунды.",
  },
  {
    icon: MessageSquareHeart,
    title: "Отзывы",
    desc: "Отзывы с Яндекс Карт и 2ГИС на сайте — живые оценки убеждают лучше любых обещаний.",
  },
  {
    icon: Share2,
    title: "ВКонтакте",
    desc: "Кнопки «Поделиться», виджет сообщества и переходы в ВКонтакте — трафик из соцсетей работает на вас.",
  },
] as const;

export function SeoSection() {
  return (
    <section id="seo" className="relative overflow-hidden py-20 lg:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="pointer-events-none absolute -right-32 top-1/4 h-[380px] w-[380px] animate-sun-glow rounded-full bg-orange-500/10 blur-[120px]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="SEO и аналитика"
          title="Сайт, который продаёт"
          accent="сам себя"
          sub="Этот лендинг устроен так же, как сайты наших клиентов: аналитика, верификация, отзывы и рейтинги подключены и работают. Нажмите на бейдж рейтинга на первом экране — он ведёт на нашу карточку."
        />

        <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SEO_ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.08, ease: "easeOut" }}
                className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 card-shadow"
              >
                <div className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand/15">
                  <Icon className="size-5.5" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold leading-snug text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </motion.article>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-brand/25 bg-gradient-to-br from-brand-soft to-transparent px-6 py-5 text-center"
        >
          <FileCheck2 className="size-5 shrink-0 text-brand" />
          <p className="text-sm leading-relaxed text-foreground/85">
            Каждый проект сдаём с подключённой аналитикой и настроенными инструментами
            вебмастера — вы сразу видите цифры, а поисковики видят ваш сайт.
          </p>
          <Link
            href="#service-seo"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brand transition-colors hover:text-brand-strong"
          >
            Подключение SEO — от 25 000 ₽
            <ExternalLink className="size-3.5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
