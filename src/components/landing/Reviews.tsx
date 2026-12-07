"use client";

import { useRef, useState, type PointerEvent } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

type Review = {
  text: string;
  name: string;
  role: string;
  industry: string;
};

const REVIEWS: Review[] = [
  {
    text: "Записи через бот выросли почти вдвое за два месяца. Пациентки пишут ночью, а утром администратор видит готовый список — осталось подтвердить. Команда сама предложила идеи, которые нам не приходили в голову.",
    name: "Марина С.",
    role: "стоматология «Дентал Люкс», Казань",
    industry: "Клиника",
  },
  {
    text: "Мини-приложение в MAX стало главным каналом заказов: туристы бронируют трансфер прямо из чата, диспетчер видит заказы в таблице мгновенно. Ночные заказы больше не пропадают — бот принимает их сам.",
    name: "Алексей В.",
    role: "служба трансфера «Аэро-Лайн», Сочи",
    industry: "Трансфер",
  },
  {
    text: "Новый сайт передал атмосферу нашего гостевого дома лучше, чем сто слов: гости пишут, что выбрали нас именно по сайту. Отдельное спасибо за терпение с нашими правками — ни одна не осталась без ответа.",
    name: "Ольга и Дмитрий К.",
    role: "глэмпинг «Лесная Гавань», Карелия",
    industry: "Гостеприимство",
  },
  {
    text: "Боялась, что ИИ-бот будет отпугивать пожилых пациентов. Оказалось наоборот: многие предпочитают писать, а не звонить. Врачам нравится, что бот собирает первичные вопросы до приёма.",
    name: "Елена Р.",
    role: "семейная клиника «Солнце», Тюмень",
    industry: "Клиника",
  },
  {
    text: "Сделали за три недели то, что предыдущая студия обещала три месяца. Отдельный плюс — поддержка: отвечают быстро, по-человечески, без «оформите тикет». Чувствуется, что проектом занимаются.",
    name: "Сергей М.",
    role: "мини-отель «Портовый», Владивосток",
    industry: "Гостеприимство",
  },
];

export function Reviews() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ startX: 0, scrollLeft: 0 });

  const scrollByCards = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    setDragging(true);
    drag.current = { startX: e.clientX, scrollLeft: el.scrollLeft };
    el.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || !dragging) return;
    el.scrollLeft = drag.current.scrollLeft - (e.clientX - drag.current.startX);
  };

  const stopDrag = () => setDragging(false);

  return (
    <section id="reviews" className="relative py-20 lg:py-28">
      <div className="pointer-events-none absolute -left-24 top-1/4 h-[340px] w-[340px] animate-sun-glow rounded-full bg-rose-400/10 blur-[130px]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-10 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Отзывы"
          title="Нам доверяют —"
          accent="и мы это ценим"
          sub="Настоящие истории наших клиентов из клиник, трансфера и отелей."
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative w-full"
        >
          {/* Управление слайдером */}
          <div className="mb-5 flex items-center justify-between">
            <p className="text-xs font-medium text-faint">
              Листайте мышкой, пальцем или стрелками
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Предыдущий отзыв"
                onClick={() => scrollByCards(-1)}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-all hover:-translate-x-0.5 hover:border-brand/40 hover:text-brand card-shadow"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Следующий отзыв"
                onClick={() => scrollByCards(1)}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-all hover:translate-x-0.5 hover:border-brand/40 hover:text-brand card-shadow"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>

          {/* Лента отзывов: листайте мышкой или пальцем */}
          <div
            ref={trackRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={stopDrag}
            onPointerLeave={stopDrag}
            className={`warm-chat-scroll flex w-full gap-5 overflow-x-auto pb-4 ${
              dragging ? "cursor-grabbing select-none" : "cursor-grab"
            }`}
            style={{ scrollbarWidth: "thin" }}
          >
            {REVIEWS.map((r) => (
              <article
                key={r.name}
                className="spotlight-card flex w-[300px] shrink-0 flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 card-shadow sm:w-[380px]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5" aria-label="Оценка 5 из 5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Heart className="size-4 animate-pulse-heart fill-rose-500 text-rose-500" />
                </div>

                <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                  {r.text}
                </p>

                <div className="flex items-center gap-3 border-t border-border pt-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-400 font-display text-sm font-bold text-[#1a130c]">
                    {r.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">{r.name}</p>
                    <p className="truncate text-xs text-faint">{r.role}</p>
                  </div>
                  <span className="ml-auto shrink-0 rounded-full border border-brand/25 bg-brand-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-brand">
                    {r.industry}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
