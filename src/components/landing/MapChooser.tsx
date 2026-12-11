"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowUpRight } from "lucide-react";

/**
 * Ссылки на карточку студии на картах.
 * При смене адреса обновите их здесь (и константы в maxapp/app.js).
 */
export const MAP_2GIS_URL = "https://2gis.ru/barnaul/firm/70000001075772744";
export const MAP_YANDEX_URL = "https://yandex.ru/maps/-/CXHtFLPe";

export const STUDIO_ADDRESS = "Барнаул, ул. Партизанская, 70, ТОЦ, офис O2";

function TwoGisLogo({ className = "size-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="#0BA02C" />
      <path
        d="M18 6.5c4.4 0 8 3.5 8 7.9 0 6-8 15.1-8 15.1s-8-9.1-8-15.1c0-4.4 3.6-7.9 8-7.9z"
        fill="#fff"
      />
      <path
        d="M18 10.5c2.9 0 5.2 2.3 5.2 5.2 0 4-5.2 10-5.2 10s-5.2-6-5.2-10c0-2.9 2.3-5.2 5.2-5.2z"
        fill="#1B63D8"
      />
    </svg>
  );
}

function YandexLogo({ className = "size-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="#FC3F1D" />
      <text
        x="18"
        y="26"
        textAnchor="middle"
        fill="#fff"
        fontSize="19"
        fontWeight="700"
        fontFamily="Arial, Helvetica, sans-serif"
      >
        Я
      </text>
    </svg>
  );
}

/**
 * Адрес как кнопка: нажатие открывает окно выбора карты.
 * Используется там, где нельзя держать состояние (например, в подвале).
 */
export function AddressMapLink({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Открыть на карте"
        className={className}
      >
        {children}
      </button>
      <MapChooser open={open} onOpenChange={setOpen} />
    </>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * Всплывающее окно «Где открыть карту?» — выбор между 2ГИС и Яндекс Картами.
 */
export function MapChooser({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden border-border bg-card p-0 sm:max-w-md">
        <div className="bg-gradient-to-br from-brand-soft via-card to-card px-6 pb-5 pt-6">
          <DialogHeader>
            <DialogTitle className="font-display text-xl leading-snug text-foreground">
              Где открыть карту?
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {STUDIO_ADDRESS}. Выберите карту, которой пользуетесь, — карточка
              студии откроется в новом окне.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="grid gap-3 px-6 py-5">
          <a
            href={MAP_2GIS_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onOpenChange(false)}
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF7EE]">
              <TwoGisLogo className="size-9" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-display text-base font-bold leading-tight text-foreground">
                2ГИС
              </span>
              <span className="mt-0.5 text-xs text-muted-foreground">
                Открыть фирму в 2ГИС
              </span>
            </span>
            <ArrowUpRight className="size-5 shrink-0 text-faint transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
          </a>

          <a
            href={MAP_YANDEX_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onOpenChange(false)}
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF1ED]">
              <YandexLogo className="size-9" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-display text-base font-bold leading-tight text-foreground">
                Яндекс Карты
              </span>
              <span className="mt-0.5 text-xs text-muted-foreground">
                Открыть на Яндекс Картах
              </span>
            </span>
            <ArrowUpRight className="size-5 shrink-0 text-faint transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
