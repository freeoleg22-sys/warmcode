"use client";

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

type GlowCardProps = {
  children: ReactNode;
  /** Максимальный угол наклона в градусах */
  tilt?: number;
  /** Показывать подсветку за курсором (spotlight) */
  spotlight?: boolean;
  /** Задержка scroll-reveal, сек */
  delay?: number;
  className?: string;
  id?: string;
};

/**
 * Современная карточка: 3D-наклон за курсором (перспектива),
 * мягкая подсветка-спотлайт за мышкой и scroll-reveal с блюром.
 */
export function GlowCard({
  children,
  tilt = 7,
  spotlight = true,
  delay = 0,
  className = "",
  id,
}: GlowCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(my, [0, 1], [tilt, -tilt]), {
    stiffness: 160,
    damping: 18,
    mass: 0.5,
  });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-tilt, tilt]), {
    stiffness: 160,
    damping: 18,
    mass: 0.5,
  });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    mx.set(px);
    my.set(py);
    if (spotlight) {
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
    }
  };

  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      id={id}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      initial={{ opacity: 0, y: 42, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      style={
        {
          rotateX,
          rotateY,
          transformPerspective: 900,
          transformStyle: "preserve-3d",
        } as CSSProperties
      }
      className={`will-change-transform ${spotlight ? "spotlight-card" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}
