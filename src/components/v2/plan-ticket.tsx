"use client";

import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import type { PointerEvent } from "react";
import { currencyOf, priceOf, type Country, type Plan } from "@/lib/plans";

const spring = { stiffness: 220, damping: 20, mass: 0.6 };

/** Tarjeta del plan comprado que se inclina siguiendo el mouse, con un brillo encima. */
export function PlanTicket({
  plan,
  country,
}: {
  plan: Plan;
  country: Country;
}) {
  const reduce = useReducedMotion();
  // Posición del puntero dentro de la tarjeta, de 0 a 1 (0.5 = centro)
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-14, 14]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [12, -12]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.28), transparent 55%)`;

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className="[perspective:900px]">
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        style={
          reduce
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="group relative w-[280px] overflow-hidden rounded-[28px] bg-shell text-left shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7),0_0_0_1px_rgba(239,235,251,0.08)] sm:w-[300px]"
      >
        <div className="relative aspect-[16/11] overflow-hidden">
          <Image
            src={plan.src}
            alt=""
            fill
            sizes="300px"
            className={`object-cover ${plan.pos}`}
          />
          <span className="absolute left-3 top-3 rounded-full bg-sand/70 px-2.5 py-1 text-[11px] text-ink backdrop-blur-md">
            Tu plan
          </span>
        </div>
        <div className="p-5">
          <p className="display text-[22px] leading-tight text-ink">
            {plan.name}
          </p>
          <p className="mt-1 text-xs text-cream">{plan.role}</p>
          <div className="mt-4 flex items-baseline justify-between border-t border-ink/10 pt-3.5">
            <span className="text-xs text-cocoa">Por mes</span>
            <span className="text-ink">
              <span className="display text-[22px]">
                ${priceOf(plan, country)}
              </span>
              <span className="ml-1 text-[11px] text-taupe">
                {currencyOf[country]}
              </span>
            </span>
          </div>
        </div>
        {!reduce && (
          <motion.div
            aria-hidden
            style={{ background: glare }}
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
      </motion.div>
    </div>
  );
}
