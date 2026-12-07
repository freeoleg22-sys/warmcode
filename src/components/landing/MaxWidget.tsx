"use client";

import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Minus, Plus, ShoppingBag, Smartphone, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/** Событие: открыть демо мини-приложения MAX (например, из секции MAX на странице). */
export const OPEN_MAX_DEMO_EVENT = "warmcode:open-max-demo";

type Item = {
  id: string;
  name: string;
  price: number;
  letter: string;
  gradient: string;
};

const ITEMS: Item[] = [
  { id: "clean", name: "Уборка студии", price: 2400, letter: "У", gradient: "from-amber-400 to-orange-500" },
  { id: "office", name: "Уборка офиса", price: 3900, letter: "О", gradient: "from-orange-400 to-rose-500" },
  { id: "after", name: "После ремонта", price: 5600, letter: "Р", gradient: "from-yellow-400 to-amber-600" },
  { id: "window", name: "Мойка окон", price: 1500, letter: "М", gradient: "from-rose-400 to-orange-500" },
];

export function MaxWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"menu" | "cart">("menu");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [ordered, setOrdered] = useState(false);

  /* Демо открывается кнопкой «Открыть демо» из секции MAX на странице */
  useEffect(() => {
    const onOpenDemo = () => setOpen(true);
    window.addEventListener(OPEN_MAX_DEMO_EVENT, onOpenDemo);
    return () => window.removeEventListener(OPEN_MAX_DEMO_EVENT, onOpenDemo);
  }, []);

  const totalItems = useMemo(
    () => Object.values(cart).reduce((sum, n) => sum + n, 0),
    [cart]
  );

  const totalPrice = useMemo(
    () =>
      Object.entries(cart).reduce((sum, [id, qty]) => {
        const item = ITEMS.find((i) => i.id === id);
        return sum + (item ? item.price * qty : 0);
      }, 0),
    [cart]
  );

  const add = (id: string) =>
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));

  const remove = (id: string) =>
    setCart((c) => {
      const next = { ...c };
      const qty = (next[id] ?? 0) - 1;
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });

  const resetDemo = () => {
    setCart({});
    setOrdered(false);
    setTab("menu");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] w-[min(94vw,420px)] overflow-y-auto border-border bg-card p-0 sm:rounded-3xl [&>button]:text-faint hover:[&>button]:text-foreground">
        <DialogHeader className="sr-only">
          <DialogTitle>Демо мини-приложения MAX</DialogTitle>
          <DialogDescription>
            Интерактивная демонстрация мини-приложения для мессенджера MAX
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center px-2 pb-8 pt-10">
          {/* Видимая плашка-заголовок */}
          <span className="mb-5 flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1.5 text-[11px] font-semibold text-brand">
            <Smartphone className="size-3.5" />
            Демо мини-приложения MAX
          </span>

          {/* Рамка телефона */}
          <div className="w-[290px] rounded-[2.4rem] border border-border bg-card-soft p-2.5 card-shadow">
            <div className="relative overflow-hidden rounded-[1.9rem] bg-card">
              {/* Чёлка */}
              <div className="flex h-7 items-center justify-center bg-surface">
                <span className="h-1.5 w-20 rounded-full bg-border" />
              </div>

              {/* Шапка приложения */}
              <div className="relative flex items-center gap-3 bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 px-4 pb-4 pt-2">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-black/25 font-display text-sm font-bold text-white">
                  ТК
                </span>
                <div className="flex-1">
                  <p className="font-display text-sm font-bold text-[#1a130c]">
                    Клининг «Тепло и Чисто»
                  </p>
                  <p className="text-[10px] font-semibold text-[#1a130c]/70">
                    мини-апп · выезд за 2 часа
                  </p>
                </div>
                <span className="relative flex size-9 items-center justify-center rounded-xl bg-black/25 text-white">
                  <ShoppingBag className="size-4.5" />
                  {totalItems > 0 ? (
                    <span className="absolute -right-1 -top-1 flex size-4.5 items-center justify-center rounded-full bg-[#1a130c] text-[10px] font-bold text-amber-300">
                      {totalItems}
                    </span>
                  ) : null}
                </span>
              </div>

              {ordered ? (
                /* Экран успеха */
                <div className="flex h-[330px] flex-col items-center justify-center gap-4 px-6 text-center">
                  <span className="flex size-16 animate-pulse-heart items-center justify-center rounded-full bg-brand-soft text-brand">
                    <BadgeCheck className="size-8" />
                  </span>
                  <div>
                    <p className="font-display text-base font-bold text-foreground">
                      Заказ принят!
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      Это демо мини-приложения. Настоящее соберём под ваш бизнес —
                      витрину, запись, оплату внутри MAX.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={resetDemo}
                    className="h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 px-5 text-sm font-bold text-[#1a130c] hover:from-orange-400 hover:to-amber-300"
                  >
                    Вернуться в меню
                  </Button>
                </div>
              ) : (
                <>
                  {/* Вкладки */}
                  <div className="flex gap-1.5 border-b border-border bg-surface px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setTab("menu")}
                      className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                        tab === "menu"
                          ? "bg-brand-soft text-brand"
                          : "text-faint hover:bg-card-soft"
                      }`}
                    >
                      Каталог
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("cart")}
                      className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                        tab === "cart"
                          ? "bg-brand-soft text-brand"
                          : "text-faint hover:bg-card-soft"
                      }`}
                    >
                      Корзина {totalItems > 0 ? `(${totalItems})` : ""}
                    </button>
                  </div>

                  {/* Каталог */}
                  {tab === "menu" ? (
                    <div className="warm-chat-scroll h-[300px] space-y-2 overflow-y-auto bg-card px-3 py-3">
                      {ITEMS.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-2xl border border-border bg-card-soft p-2.5"
                        >
                          <span
                            className={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} font-display text-sm font-bold text-white`}
                          >
                            {item.letter}
                          </span>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-foreground">
                              {item.name}
                            </p>
                            <p className="text-xs font-bold text-brand">
                              {item.price.toLocaleString("ru-RU")} ₽
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Добавить «${item.name}» в корзину`}
                            onClick={() => add(item.id)}
                            className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 text-[#1a130c] transition-transform hover:scale-105"
                          >
                            <Plus className="size-4.5" />
                          </button>
                        </div>
                      ))}
                      <p className="px-1 pb-1 pt-1.5 text-center text-[10px] leading-relaxed text-faint">
                        Демо интерфейса. Ваше приложение будет выглядеть в фирменном
                        стиле вашей компании.
                      </p>
                    </div>
                  ) : (
                    /* Корзина */
                    <div className="flex h-[300px] flex-col bg-card">
                      {totalItems === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 text-center">
                          <span className="flex size-14 items-center justify-center rounded-full bg-card-soft text-faint">
                            <ShoppingBag className="size-6" />
                          </span>
                          <p className="text-sm font-semibold text-muted-foreground">
                            Корзина пуста
                          </p>
                          <button
                            type="button"
                            onClick={() => setTab("menu")}
                            className="text-xs font-semibold text-brand underline-offset-4 hover:underline"
                          >
                            Перейти в каталог
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="warm-chat-scroll flex-1 space-y-2 overflow-y-auto px-3 py-3">
                            {Object.entries(cart).map(([id, qty]) => {
                              const item = ITEMS.find((i) => i.id === id);
                              if (!item) return null;
                              return (
                                <div
                                  key={id}
                                  className="flex items-center gap-2.5 rounded-2xl border border-border bg-card-soft p-2.5"
                                >
                                  <span
                                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${item.gradient} font-display text-xs font-bold text-white`}
                                  >
                                    {item.letter}
                                  </span>
                                  <div className="flex-1">
                                    <p className="text-xs font-semibold text-foreground">
                                      {item.name}
                                    </p>
                                    <p className="text-[11px] font-bold text-brand">
                                      {(item.price * qty).toLocaleString("ru-RU")} ₽
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      aria-label={`Убрать одну услугу «${item.name}»`}
                                      onClick={() => remove(id)}
                                      className="flex size-7 items-center justify-center rounded-lg bg-background text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                      <Minus className="size-3.5" />
                                    </button>
                                    <span className="w-5 text-center text-xs font-bold text-foreground">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={`Добавить услугу «${item.name}»`}
                                      onClick={() => add(id)}
                                      className="flex size-7 items-center justify-center rounded-lg bg-brand-soft text-brand transition-colors hover:bg-brand/20"
                                    >
                                      <Plus className="size-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Удалить «${item.name}» из корзины`}
                                      onClick={() =>
                                        setCart((c) => {
                                          const next = { ...c };
                                          delete next[id];
                                          return next;
                                        })
                                      }
                                      className="ml-0.5 flex size-7 items-center justify-center rounded-lg text-faint transition-colors hover:bg-red-500/10 hover:text-red-500"
                                    >
                                      <Trash2 className="size-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="border-t border-border p-3">
                            <div className="mb-2.5 flex items-center justify-between px-1">
                              <span className="text-xs text-muted-foreground">Итого</span>
                              <span className="font-display text-base font-bold text-brand">
                                {totalPrice.toLocaleString("ru-RU")} ₽
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setOrdered(true)}
                              className="h-11 w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 text-sm font-bold text-[#1a130c] shadow-lg shadow-orange-500/25 transition-all hover:from-orange-400 hover:to-amber-300"
                            >
                              Оформить заказ
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <p className="mt-5 max-w-[290px] text-center text-xs leading-relaxed text-muted-foreground">
            Так выглядит мини-приложение вашей компании в мессенджере MAX.
            Хотите такое?{" "}
            <a
              href="#contacts"
              onClick={() => setOpen(false)}
              className="font-semibold text-brand underline-offset-4 hover:underline"
            >
              Оставьте заявку
            </a>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
