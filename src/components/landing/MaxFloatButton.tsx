"use client";

import { useEffect, useState } from "react";

/**
 * Плавающая кнопка мини-приложения MAX.
 * Появляется после прокрутки (как ИИ-чат) и ведёт на чат-бота студии:
 * диплинк https://max.ru/<bot>?startapp открывает мини-приложение
 * прямо в MAX (без запуска самого бота). Адрес настраивается
 * переменной NEXT_PUBLIC_MAX_BOT_URL.
 * Расположена над кнопкой ИИ-консультанта в правом нижнем углу.
 */

const MAX_BOT_URL =
  process.env.NEXT_PUBLIC_MAX_BOT_URL?.trim() || "https://max.ru/se15293351_bot?startapp";

function MaxLogo() {
  /* Официальный логотип MAX (брендбук go.max.ru/brandbook, max-colored.svg) */
  return <img src="/max-logo.svg" alt="" aria-hidden="true" className="size-full" />;
}

export function MaxFloatButton() {
  const [visible, setVisible] = useState(false);

  /* Показывать после прокрутки, чтобы не перекрывать первый экран */
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href={MAX_BOT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Открыть мини-приложение студии в MAX"
      title="Открыть мини-приложение в MAX"
      className={`floating-widget fixed bottom-[5.25rem] right-5 z-40 flex size-12 items-center justify-center rounded-2xl border border-border bg-white shadow-xl shadow-indigo-500/20 transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-ping rounded-2xl bg-indigo-400/20 [animation-duration:3.2s]"
      />
      <span className="relative size-7">
        <MaxLogo />
      </span>
    </a>
  );
}
