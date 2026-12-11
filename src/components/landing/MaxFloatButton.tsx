"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

/**
 * Плавающая кнопка мини-приложения MAX — официальный логотип MAX
 * (брендбук go.max.ru/brandbook) в белом круге + всплывающая подсказка,
 * которую можно закрыть.
 *
 * Ведёт на диплинк бота: https://max.ru/<bot>?startapp открывает
 * мини-приложение прямо в MAX. Адрес настраивается переменной
 * NEXT_PUBLIC_MAX_BOT_URL.
 *
 * ИИ-консультант живёт в самом мини-приложении (вкладка «ИИ»),
 * поэтому отдельный чат-виджет на сайте не показывается.
 */

const MAX_BOT_URL =
  process.env.NEXT_PUBLIC_MAX_BOT_URL?.trim() || "https://max.ru/se15293351_bot?startapp";

const DISMISS_KEY = "max-app-tip-dismissed";

export function MaxFloatButton() {
  const [visible, setVisible] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  /* Подсказку показываем один раз за сессию, если её не закрывали */
  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  /* Кнопка появляется после прокрутки, чтобы не перекрывать первый экран */
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Подсказка — через полторы секунды после появления кнопки */
  useEffect(() => {
    if (!visible || dismissed) return;
    const timer = window.setTimeout(() => setShowTip(true), 1500);
    return () => window.clearTimeout(timer);
  }, [visible, dismissed]);

  const dismiss = () => {
    setShowTip(false);
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* приватный режим — просто не запоминаем */
    }
  };

  return (
    <div className="floating-widget fixed bottom-5 right-5 z-40 flex items-center gap-3">
      <AnimatePresence>
        {showTip ? (
          <motion.div
            role="dialog"
            aria-label="Мини-приложение MAX"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative max-w-[17.5rem] rounded-2xl bg-[#2B2622] px-4 py-3 pr-9 text-white shadow-xl shadow-black/25"
          >
            <p className="text-sm font-bold leading-snug">Откройте мини-приложение MAX</p>
            <p className="mt-1 text-xs leading-relaxed text-white/70">
              Заявку, услуги и ИИ-помощник в&nbsp;мессенджере
            </p>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Закрыть подсказку"
              className="absolute -right-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-white text-[#2B2622] shadow-md transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <X className="size-3.5" strokeWidth={2.5} />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.a
        href={MAX_BOT_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Открыть мини-приложение студии в MAX"
        title="Мини-приложение в MAX"
        initial={false}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={`flex size-14 shrink-0 items-center justify-center rounded-full bg-white shadow-xl shadow-black/15 ring-1 ring-black/5 transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 ${
          visible ? "" : "pointer-events-none"
        }`}
      >
        {/* Официальный логотип MAX (брендбук go.max.ru/brandbook) */}
        <img src="/max-logo.svg" alt="" aria-hidden="true" className="size-9" />
      </motion.a>
    </div>
  );
}
