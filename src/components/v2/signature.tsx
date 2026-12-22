"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";

/** Rúbrica a mano que se dibuja sola debajo del texto al entrar en pantalla. */
export function Signature({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useReducedMotion();

  return (
    <svg ref={ref} aria-hidden viewBox="0 8 320 50" fill="none" className={`text-clay ${className}`}>
      <motion.path
        d="M6 34 C70 17 190 6 304 12 C320 13 317 20 298 23 C226 32 142 34 98 44 C82 48 88 54 106 52 C150 46 206 42 252 46"
        stroke="currentColor"
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={inView || reduce ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{
          pathLength: { duration: 1.1, delay: 0.45, ease: [0.65, 0, 0.35, 1] },
          opacity: { duration: 0.05, delay: 0.45 },
        }}
      />
    </svg>
  );
}
