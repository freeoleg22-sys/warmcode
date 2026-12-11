import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { AddressMapLink } from "./MapChooser";

const FOOTER_NAV = [
  { href: "#services", label: "Услуги" },
  { href: "#works", label: "Проекты" },
  { href: "#industries", label: "Кому помогаем" },
  { href: "#pricing", label: "Тарифы" },
  { href: "#reviews", label: "Отзывы" },
  { href: "#faq", label: "Вопросы" },
  { href: "#contacts", label: "Контакты" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        {/* О студии */}
        <div className="flex flex-col gap-4">
          <Link href="#top" className="flex items-center gap-2.5" aria-label="Тёплый Код">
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
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Веб-студия из Барнаула. Сайты, мини-приложения MAX и ИИ чат-боты
            для клиник, трансфера, гостеприимства, клининга и сервисного
            бизнеса — с гарантией и по договору.
          </p>
          <p className="text-xs leading-relaxed text-faint">
            ИП Колупанов Олег Алексеевич
            <br />
            ИНН и ОГРНИП — по запросу
          </p>
        </div>

        {/* Навигация */}
        <nav className="flex flex-col gap-3" aria-label="Навигация в подвале">
          <p className="font-display text-sm font-semibold uppercase tracking-wider text-foreground/70">
            Разделы
          </p>
          {FOOTER_NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="w-fit text-sm text-muted-foreground transition-colors hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Контакты */}
        <div className="flex flex-col gap-3">
          <p className="font-display text-sm font-semibold uppercase tracking-wider text-foreground/70">
            Контакты
          </p>
          <a
            href="tel:+79967082857"
            className="flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-brand"
          >
            <Phone className="size-4 text-brand/80" />
            +7 996 708-28-57
          </a>
          <a
            href="mailto:ole.g.ko.22@yandex.ru"
            className="flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-brand"
          >
            <Mail className="size-4 text-brand/80" />
            ole.g.ko.22@yandex.ru
          </a>
          <AddressMapLink className="flex items-start gap-2.5 text-left text-sm leading-relaxed text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brand/80" />
            Барнаул, ул. Партизанская, 70, ТОЦ, офис O2, Центральный район, 656049
          </AddressMapLink>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-faint sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {year} ИП Колупанов Олег Алексеевич · Тёплый Код</p>
          <p>Сделано с теплом в Барнауле</p>
        </div>
      </div>
    </footer>
  );
}
