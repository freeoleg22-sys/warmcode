"use client";

import { ExternalLink, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "./SectionHeading";
import { GlowCard } from "./anim/GlowCard";

type Work = {
  name: string;
  client: string;
  desc: string;
  metric: string;
  tags: string[];
  url: string;
  gradient: string;
  previewTag: string;
  previewTitle: string;
  previewSub: string;
  /** Внешняя ссылка на живой сайт (для реальных проектов) */
  liveUrl?: string;
};

const WORKS: Work[] = [
  {
    name: "«Шаг за Шагом»",
    client: "Центр реабилитации детей · Барнаул",
    desc: "Сайт центра детской реабилитации: специалисты и методики, запись на диагностику, новости и галерея. Тёплая анимированная подача — как философия центра.",
    metric: "Живой проект",
    tags: ["Медицина", "Запись онлайн"],
    url: "h1k2waywdwb1-d.space-z.ai",
    liveUrl: "https://h1k2waywdwb1-d.space-z.ai/",
    gradient: "from-amber-300 via-orange-500 to-rose-600",
    previewTag: "Центр реабилитации",
    previewTitle: "Шаг за Шагом",
    previewSub: "Каждый шаг приближает к счастью",
  },
  {
    name: "«Биг Бенов»",
    client: "Школа языков · Барнаул",
    desc: "Сайт языковой школы: программы английского и китайского для детей и взрослых, выездные лагеря, база знаний и удобная запись на занятия.",
    metric: "Живой проект",
    tags: ["Образование", "Китайский"],
    url: "bigbenov.ru",
    liveUrl: "https://bigbenov.ru/",
    gradient: "from-yellow-400 via-amber-500 to-orange-700",
    previewTag: "Школа языков",
    previewTitle: "БИГ БЕНОВ",
    previewSub: "Английский и китайский для детей и взрослых",
  },
  {
    name: "«Бани под ключ»",
    client: "Строительство бань",
    desc: "Сайт компании по строительству бань под ключ: каталог готовых проектов, калькулятор стоимости и онлайн-заявка на замер.",
    metric: "+52% заявок на проект",
    tags: ["Каталог", "Калькулятор"],
    url: "bani-pod-klyuch.ru",
    gradient: "from-amber-600 via-orange-700 to-stone-800",
    previewTag: "Проекты и цены",
    previewTitle: "Бани под ключ",
    previewSub: "Проектируем и строим под ключ",
  },
  {
    name: "«Дентал Люкс»",
    client: "Стоматология · Казань",
    desc: "Лендинг клиники с онлайн-записью к врачу и ИИ-ботом, который собирает первичные вопросы пациента ещё до приёма.",
    metric: "−38% стоимости лида",
    tags: ["Лендинг", "Онлайн-запись"],
    url: "dental-lux.ru",
    gradient: "from-rose-400 via-orange-500 to-amber-600",
    previewTag: "Запись онлайн",
    previewTitle: "Дентал Люкс",
    previewSub: "Без боли и очередей",
  },
  {
    name: "«Аэро-Лайн»",
    client: "Служба трансфера · Сочи",
    desc: "Сайт и мини-приложение MAX для бронирования трансфера: калькулятор тарифов, оплата онлайн — ночные заказы принимает бот.",
    metric: "Ночные заказы не пропадают",
    tags: ["MAX", "Трансфер"],
    url: "aero-line.ru",
    gradient: "from-orange-400 via-red-500 to-rose-700",
    previewTag: "Бронирование",
    previewTitle: "Аэро-Лайн",
    previewSub: "Трансфер в два касания",
  },
  {
    name: "«Лесная Гавань»",
    client: "Глэмпинг · Карелия",
    desc: "Атмосферный сайт глэмпинга: календарь свободных номеров, бронирование с предоплатой и тур-страницы по программам отдыха.",
    metric: "×2,3 брони за сезон",
    tags: ["Гостеприимство", "Бронирование"],
    url: "lesnaya-gavan.ru",
    gradient: "from-amber-400 via-orange-600 to-emerald-700",
    previewTag: "Календарь брони",
    previewTitle: "Лесная Гавань",
    previewSub: "Отдых в тишине карельского леса",
  },
];

function WorkCard({ w, i }: { w: Work; i: number }) {
  const inner = (
    <>
      {/* Мокап браузера */}
      <div className="border-b border-border bg-surface">
        <div className="flex items-center gap-1.5 border-b border-border bg-card-soft px-3.5 py-2.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#37c840]" />
          <span className="ml-2.5 flex-1 truncate rounded-md bg-background px-2.5 py-0.5 font-mono text-[10px] text-faint">
            {w.url}
          </span>
        </div>

        <div className="relative h-44 overflow-hidden bg-gradient-to-br">
          <div
            className={`absolute inset-0 origin-center bg-gradient-to-br ${w.gradient} transition-transform duration-700 ease-out group-hover:scale-110`}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.22),transparent_60%)]" />
          <div className="relative flex h-full flex-col justify-between p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-bold uppercase tracking-wider text-white/90">
                {w.name}
              </span>
              <span className="rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/85 backdrop-blur-sm">
                {w.previewTag}
              </span>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-white drop-shadow-sm sm:text-2xl">
                {w.previewTitle}
              </p>
              <p className="mt-1 text-xs text-white/80">{w.previewSub}</p>
              <div className="mt-3 flex gap-2">
                <span className="h-1.5 w-14 rounded-full bg-white/40" />
                <span className="h-1.5 w-6 rounded-full bg-white/25" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* О проекте */}
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-foreground">
              {w.name}
            </h3>
            <p className="text-xs uppercase tracking-wider text-faint">{w.client}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand">
            {w.liveUrl ? <ExternalLink className="size-3.5" /> : <TrendingUp className="size-3.5" />}
            {w.metric}
          </span>
        </div>
        <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{w.desc}</p>
        <div className="flex flex-wrap gap-1.5">
          {w.tags.map((tag) => (
            <Badge
              key={tag}
              variant="outline"
              className="border-border bg-card-soft text-[11px] font-medium text-muted-foreground"
            >
              {tag}
            </Badge>
          ))}
        </div>
        {w.liveUrl ? (
          <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
            Открыть сайт
            <ExternalLink className="size-3.5" />
          </span>
        ) : null}
      </div>
    </>
  );

  const cls =
    "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-2xl hover:shadow-orange-500/10 card-shadow shine-hover";

  return (
    <GlowCard tilt={5} delay={(i % 3) * 0.08} className="h-full">
      {w.liveUrl ? (
        <a
          href={w.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cls}
          aria-label={`Открыть сайт проекта ${w.name}`}
        >
          {inner}
        </a>
      ) : (
        <article className={cls}>{inner}</article>
      )}
    </GlowCard>
  );
}

export function Works() {
  return (
    <section id="works" className="relative py-20 lg:py-28">
      <div className="pointer-events-none absolute right-0 top-1/4 h-[380px] w-[380px] animate-sun-glow rounded-full bg-amber-500/10 blur-[130px]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Наши проекты"
          title="Работы, которые"
          accent="работают"
          sub="От реабилитационного центра и языковой школы до бань, клиник, трансфера и глэмпингов. Каждый сайт — история про результат."
        />

        <div className="grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
          {WORKS.map((w, i) => (
            <WorkCard key={w.name} w={w} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
