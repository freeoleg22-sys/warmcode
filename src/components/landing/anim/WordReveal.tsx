"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

type WordRevealProps = {
  /** Основной текст заголовка (обычные слова) */
  text: string;
  /** Акцентное слово/фраза — выезжает градиентным */
  accent?: string;
  /** Задержка старта, сек */
  delay?: number;
  as?: "h1" | "h2";
  className?: string;
};

/**
 * Заголовок с современным word-by-word reveal:
 * каждое слово выезжает из маски с каскадной задержкой.
 * whileInView через useInView-хук (надёжно работает на inline-элементах).
 */
export function WordReveal({
  text,
  accent,
  delay = 0,
  as = "h2",
  className = "",
}: WordRevealProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  const words = text.split(" ").filter(Boolean);
  const accentWords = accent ? accent.split(" ").filter(Boolean) : [];

  const Tag = as;

  const wordMotion = (i: number) => ({
    initial: { y: "115%", opacity: 0 },
    animate: inView ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 },
    transition: {
      duration: 0.6,
      delay: delay + i * 0.055,
      ease: [0.21, 0.47, 0.32, 0.98] as [number, number, number, number],
    },
  });

  return (
    <Tag ref={ref} className={className}>
      {words.map((w, i) => (
        <span
          key={`w-${i}`}
          className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom"
        >
          <motion.span className="inline-block" {...wordMotion(i)}>
            {w}
            {"\u00A0"}
          </motion.span>
        </span>
      ))}
      {accentWords.map((w, i) => (
        <span
          key={`a-${i}`}
          className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom"
        >
          <motion.span className="grad-text inline-block" {...wordMotion(words.length + i)}>
            {w}
            {"\u00A0"}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
