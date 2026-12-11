"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { ChevronDown, Menu, Phone } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";

type NavItem = { href: string; label: string; price?: string };
type NavGroup = { id: string; label: string; items: NavItem[] };

/* Пункты меню, сгруппированные для аккордеона */
const NAV_GROUPS: NavGroup[] = [
  {
    id: "services",
    label: "Услуги",
    items: [
      { href: "#service-landing", label: "Лендинги и промо-сайты", price: "от 70 000 ₽" },
      { href: "#service-corp", label: "Корпоративные сайты и каталоги", price: "от 120 000 ₽" },
      { href: "#service-max", label: "Мини-приложения MAX", price: "от 45 000 ₽" },
      { href: "#service-crm", label: "Мини-CRM и личный кабинет", price: "в тарифе «Бизнес»" },
      { href: "#service-bots", label: "ИИ чат-боты", price: "от 35 000 ₽" },
      { href: "#service-seo", label: "SEO и аналитика", price: "от 25 000 ₽" },
      { href: "#service-content", label: "Автопостинг и рассылки MAX", price: "от 30 000 ₽" },
      { href: "#service-integrations", label: "Интеграции и автоматизация", price: "от 25 000 ₽" },
      { href: "#service-care", label: "Поддержка и развитие", price: "от 15 000 ₽/мес" },
    ],
  },
  {
    id: "company",
    label: "Компания",
    items: [
      { href: "#works", label: "Наши проекты" },
      { href: "#industries", label: "Кому помогаем" },
      { href: "#seo", label: "SEO и рейтинги" },
    ],
  },
  {
    id: "clients",
    label: "Клиентам",
    items: [
      { href: "#pricing", label: "Тарифы" },
      { href: "#faq", label: "Вопросы и ответы" },
      { href: "#contacts", label: "Контакты" },
    ],
  },
];

function Logo() {
  return (
    <Link href="#top" className="flex items-center gap-2.5" aria-label="Тёплый Код — на главный экран">
      {/* Логотип: оранжевый круг с пламенем (public/logo.png) */}
      <img
        src="/logo.png"
        alt=""
        aria-hidden="true"
        className="size-9 rounded-full shadow-lg shadow-orange-500/30"
      />
      <span className="font-display text-base font-bold tracking-tight text-foreground">
        Тёплый<span className="text-brand">Код</span>
      </span>
    </Link>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState("");
  /* Группа, над которой сейчас курсор: клик по открытой группе не должен её закрывать */
  const hoveredGroup = useRef("");

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-border bg-background/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      {/* Прогресс-бар скролла */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-orange-600 via-amber-400 to-orange-500"
      />

      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Навигация для десктопа: аккордеон-меню с группами пунктов */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Основная навигация">
          <Accordion
            type="single"
            collapsible
            value={openGroup}
            onValueChange={(value) => {
              /* Radix просит закрыть группу, но курсор всё ещё над ней — оставляем открытым */
              if (value === "" && hoveredGroup.current) {
                setOpenGroup(hoveredGroup.current);
                return;
              }
              setOpenGroup(value);
            }}
            className="flex items-center gap-1"
          >
            {NAV_GROUPS.map((group) => (
              <div
                key={group.id}
                onMouseEnter={() => {
                  hoveredGroup.current = group.id;
                  setOpenGroup(group.id);
                }}
                onMouseLeave={() => {
                  hoveredGroup.current = "";
                  setOpenGroup("");
                }}
              >
                <AccordionItem value={group.id} className="relative border-none">
                  <AccordionTrigger className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-brand hover:no-underline data-[state=open]:text-brand [&>svg]:hidden">
                    {group.label}
                    <ChevronDown
                      className={`size-4 transition-transform duration-200 ${
                        openGroup === group.id ? "rotate-180" : ""
                      }`}
                    />
                  </AccordionTrigger>
                  <AccordionContent className="absolute left-0 top-full z-50 mt-1 w-80 rounded-2xl border border-border bg-card p-2 card-shadow">
                    <div className="flex flex-col">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenGroup("")}
                          className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-brand-soft hover:text-brand"
                        >
                          <span>{item.label}</span>
                          {item.price ? (
                            <span className="shrink-0 text-xs font-semibold text-brand/75">
                              {item.price}
                            </span>
                          ) : null}
                        </Link>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </div>
            ))}
          </Accordion>
        </nav>

        <div className="hidden items-center gap-3.5 lg:flex">
          <a
            href="tel:+79967082857"
            className="flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-brand"
          >
            <Phone className="size-4 text-brand" />
            +7 996 708-28-57
          </a>
          <ThemeToggle />
          <Button
            asChild
            className="bg-gradient-to-r from-orange-500 to-amber-400 font-semibold text-[#1a130c] shadow-lg shadow-orange-500/25 hover:from-orange-400 hover:to-amber-300"
          >
            <Link href="#contacts">Оставить заявку</Link>
          </Button>
        </div>

        {/* Мобильное меню: шторка с аккордеоном */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Открыть меню"
                className="text-foreground"
              >
                <Menu className="size-6" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[300px] overflow-y-auto border-border bg-card text-foreground"
            >
              <SheetTitle className="sr-only">Меню сайта</SheetTitle>
              <SheetDescription className="sr-only">
                Навигация по сайту: услуги, компания и разделы для клиентов
              </SheetDescription>
              <div className="mt-2">
                <Logo />
              </div>
              <nav className="mt-8 flex flex-col gap-1" aria-label="Мобильная навигация">
                <Accordion type="single" collapsible>
                  {NAV_GROUPS.map((group) => (
                    <AccordionItem
                      key={group.id}
                      value={group.id}
                      className="border-b border-border"
                    >
                      <AccordionTrigger className="py-3.5 text-left font-display text-base font-semibold text-foreground hover:text-brand hover:no-underline data-[state=open]:text-brand [&>svg]:text-brand/70">
                        {group.label}
                      </AccordionTrigger>
                      <AccordionContent className="pb-2">
                        <div className="flex flex-col gap-0.5">
                          {group.items.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                              className="rounded-lg px-3 py-2.5 transition-colors hover:bg-card-soft"
                            >
                              <span className="block text-sm text-muted-foreground">
                                {item.label}
                              </span>
                              {item.price ? (
                                <span className="block text-xs font-semibold text-brand/85">
                                  {item.price}
                                </span>
                              ) : null}
                            </Link>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>

                <a
                  href="tel:+79967082857"
                  className="mt-4 flex items-center gap-2.5 rounded-xl border border-border bg-card-soft px-4 py-3 text-sm font-semibold text-foreground"
                >
                  <Phone className="size-4 text-brand" />
                  +7 996 708-28-57
                </a>
                <Button
                  asChild
                  className="mt-3 bg-gradient-to-r from-orange-500 to-amber-400 font-semibold text-[#1a130c] hover:from-orange-400 hover:to-amber-300"
                >
                  <Link href="#contacts" onClick={() => setMobileOpen(false)}>
                    Оставить заявку
                  </Link>
                </Button>
                <p className="mt-4 text-xs leading-relaxed text-faint">
                  ole.g.ko.22@yandex.ru
                  <br />
                  Барнаул, ул. Партизанская, 70, ТОЦ, офис O2
                </p>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
