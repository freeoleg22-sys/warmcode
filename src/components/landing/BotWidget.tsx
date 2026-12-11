"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, Loader2, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Msg = { role: "user" | "assistant"; content: string };

const GREETING: Msg = {
  role: "assistant",
  content:
    "Привет! Я ИИ-консультант студии «Тёплый Код». Расскажу про услуги, тарифы и сроки. Что вас интересует?",
};

const QUICK_REPLIES = [
  "Сколько стоит лендинг?",
  "Что такое мини-CRM?",
  "Как оставить заявку?",
];

/* Адрес чат-API: /api/chat (Node-хостинг) или /chat.php (PHP-хостинг) —
   задаётся в .env при сборке (NEXT_PUBLIC_CHAT_ENDPOINT). */
const CHAT_ENDPOINT = process.env.NEXT_PUBLIC_CHAT_ENDPOINT?.trim() || "/api/chat";

const FALLBACK =
  "Кажется, я немного перегрелся и не смог ответить. Позвоните нам: +7 996 708-28-57 — поможем сразу.";

export function BotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  /* Плавающая кнопка появляется после прокрутки, чтобы не перекрывать первый экран */
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  const send = async (text: string) => {
    const value = text.trim();
    if (!value || loading) return;

    const next: Msg[] = [...messages, { role: "user", content: value }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: value,
          history: next.slice(-9, -1),
        }),
      });
      const data: unknown = await res.json();
      const reply =
        typeof data === "object" && data !== null && "reply" in data
          ? String((data as { reply: unknown }).reply)
          : "";
      setMessages((m) => [
        ...m,
        { role: "assistant", content: reply || FALLBACK },
      ]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: FALLBACK }]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void send(input);
  };

  return (
    <>
      {/* Кнопка открытия чата */}
      {!open ? (
        <button
          type="button"
          aria-label="Открыть чат с ИИ-консультантом"
          onClick={() => setOpen(true)}
          className={`floating-widget fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-[#1a130c] shadow-xl shadow-orange-500/30 transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 ${
            visible
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-full bg-orange-400/40 [animation-duration:2.8s]"
          />
          <Bot className="relative size-6" />
        </button>
      ) : null}

      {/* Панель чата */}
      {open ? (
        <div
          role="dialog"
          aria-label="Чат с ИИ-консультантом"
          className="fixed inset-x-4 bottom-4 z-50 flex h-[min(540px,74vh)] w-auto flex-col overflow-hidden rounded-3xl border border-border bg-card card-shadow sm:inset-x-auto sm:right-5 sm:w-[380px]"
        >
          {/* Шапка */}
          <div className="flex items-center gap-3 border-b border-border bg-gradient-to-r from-brand-soft via-card-soft to-transparent px-4 py-3.5">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-[#1a130c] shadow-lg shadow-orange-500/25">
              <Bot className="size-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground">ИИ-консультант</p>
              <p className="flex items-center gap-1.5 text-[11px] text-faint">
                <span className="size-1.5 animate-pulse-heart rounded-full bg-emerald-500" />
                онлайн · отвечает мгновенно
              </p>
            </div>
            <button
              type="button"
              aria-label="Закрыть чат"
              onClick={() => setOpen(false)}
              className="flex size-8 items-center justify-center rounded-lg text-faint transition-colors hover:bg-card-soft hover:text-foreground"
            >
              <X className="size-4.5" />
            </button>
          </div>

          {/* Сообщения */}
          <div
            ref={scrollRef}
            className="warm-chat-scroll flex-1 space-y-3 overflow-y-auto bg-background px-4 py-4"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "rounded-br-md bg-gradient-to-br from-orange-500 to-amber-400 font-medium text-[#1a130c]"
                      : "rounded-bl-md border border-border bg-card-soft text-foreground"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {loading ? (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-border bg-card-soft px-4 py-3">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="size-1.5 animate-bounce rounded-full bg-brand/80"
                      style={{ animationDelay: `${d * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Быстрые вопросы */}
          {messages.length <= 2 && !loading ? (
            <div className="flex flex-wrap gap-1.5 bg-background px-4 pb-2">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void send(q)}
                  className="rounded-full border border-brand/30 bg-brand-soft px-3 py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand/20"
                >
                  {q}
                </button>
              ))}
            </div>
          ) : null}

          {/* Ввод */}
          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t border-border bg-card p-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Напишите вопрос..."
              aria-label="Сообщение для ИИ-консультанта"
              className="h-10 flex-1 rounded-xl border-border bg-card-soft text-sm text-foreground placeholder:text-faint focus-visible:border-brand/50 focus-visible:ring-brand/20"
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Отправить сообщение"
              disabled={loading || !input.trim()}
              className="size-10 shrink-0 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 text-[#1a130c] shadow-lg shadow-orange-500/25 hover:from-orange-400 hover:to-amber-300 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="size-4.5 animate-spin" />
              ) : (
                <Send className="size-4.5" />
              )}
            </Button>
          </form>
        </div>
      ) : null}
    </>
  );
}
