"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeading } from "./SectionHeading";

const FAQ_ITEMS = [
  {
    q: "Сколько стоит разработка сайта?",
    a: "Лендинг «Старт» — от 70 000 ₽, тариф «Бизнес» (сайт + мини-приложение MAX + ИИ чат-бот) — от 140 000 ₽, поддержка — от 15 000 ₽/мес. Точная смета зависит от объёма и интеграций; после короткого брифа посчитаем бесплатно за 48 часов.",
  },
  {
    q: "Сколько времени занимает разработка?",
    a: "Лендинг с базовым ботом — 7–10 дней. Полноценный многостраничный сайт с мини-приложением MAX, онлайн-записью и ИИ-ботом — 2–3 недели. Срок фиксируем в договоре: за 7 лет ни один проект не был сдан позже оговорённого.",
  },
  {
    q: "Что такое мини-приложение MAX?",
    a: "Это приложение внутри мессенджера MAX: клиенту не нужно ничего скачивать и запоминать пароли. Витрина услуг, онлайн-запись, уведомления и оплата — всё в двух касаниях. Идеально для клиник, трансфера, отелей и клининга.",
  },
  {
    q: "Что нужно от меня для старта?",
    a: "Минимум: 30 минут на созвон. Тексты, фотографии и логотип — в идеале, но если их нет, поможем подготовить: подберём контент и напишем продающие тексты.",
  },
  {
    q: "Вы работаете по договору?",
    a: "Да. Мы — ИП Колупанов Олег Алексеевич, работаем по договору с гарантией 6 месяцев. Оплата безналичным переводом или картой, возможна поэтапная оплата: 50% на старте, 50% перед запуском.",
  },
  {
    q: "Поддерживаете ли сайт после запуска?",
    a: "Да, тариф «Забота» — от 15 000 ₽/мес: правки, мониторинг, бэкапы, доработки и обучение бота новым услугам. Или обучим вас вести сайт самостоятельно — бесплатно.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="relative py-20 lg:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-10 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Вопросы и ответы"
          title="Спрашиваете —"
          accent="отвечаем честно"
          sub="Если не нашли свой вопрос, напишите нам — ответим без бюрократии. Или спросите у ИИ-консультанта в правом нижнем углу."
        />

        <div className="w-full max-w-3xl">
          <Accordion type="single" collapsible className="w-full">
            {FAQ_ITEMS.map((item, i) => (
              <AccordionItem
                key={item.q}
                value={`faq-${i}`}
                className="rounded-2xl border border-border bg-card px-5 transition-colors data-[state=open]:border-brand/30 sm:px-6 [&:not(:last-child)]:mb-3"
              >
                <AccordionTrigger className="gap-4 py-5 text-left font-display text-[15px] font-semibold leading-snug text-foreground hover:text-brand hover:no-underline data-[state=open]:text-brand [&>svg]:shrink-0 [&>svg]:text-brand/70">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
