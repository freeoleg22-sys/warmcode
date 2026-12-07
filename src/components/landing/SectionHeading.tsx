"use client";

import { motion } from "framer-motion";
import { WordReveal } from "./anim/WordReveal";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  /** Акцентная часть заголовка — градиентная, выезжает последней */
  accent?: string;
  sub?: string;
  align?: "center" | "left";
};

export function SectionHeading({
  eyebrow,
  title,
  accent,
  sub,
  align = "center",
}: SectionHeadingProps) {
  const alignCls =
    align === "center" ? "items-center text-center mx-auto" : "items-start text-left";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`flex w-full max-w-2xl flex-col gap-4 ${alignCls}`}
    >
      <motion.span
        initial={{ opacity: 0, scale: 0.86 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand"
      >
        <span aria-hidden="true" className="size-1.5 animate-pulse-heart rounded-full bg-brand" />
        {eyebrow}
      </motion.span>

      <WordReveal
        text={title}
        accent={accent}
        className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl"
      />

      {sub ? (
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, delay: 0.25, ease: "easeOut" }}
          className="text-base leading-relaxed text-muted-foreground"
        >
          {sub}
        </motion.p>
      ) : null}
    </motion.div>
  );
}
