"use client";

import { AndroidLogo, AppleLogo, Check } from "@phosphor-icons/react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ease } from "./ui";

/** Colores de Wodup (modo oscuro de wodup.fit), no los de la página. */
const w = {
  bg: "#0d0e10",
  surface: "#15171b",
  surface2: "#1c1f24",
  border: "#24282f",
  text: "#f4f5f2",
  text2: "#a6acb4",
  text3: "#80868e",
  volt: "#d7f251",
  voltInk: "#131503",
  voltBg: "#282d20",
};

const stores = [
  { label: "App Store", href: "https://apps.apple.com/app/id6812929141", Icon: AppleLogo },
  { label: "Google Play", href: "https://play.google.com/store/apps/details?id=wodup.app", Icon: AndroidLogo },
];

const points = ["Tu entrenamiento de cada día", "Tus kilos según tus marcas", "Cargás tus resultados"];

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

const card = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease } },
};

/** Sección breve: los alumnos entrenan con la app Wodup. */
export function AppSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduce = !!useReducedMotion();
  const on = inView || reduce;

  return (
    <section id="app" aria-label="La app" className="mx-auto max-w-[1180px] px-5 pb-32 sm:pb-40">
      <motion.div
        ref={ref}
        initial={reduce ? false : { opacity: 0, y: 32 }}
        animate={on ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.9, ease }}
        style={{ backgroundColor: w.surface, borderColor: w.border, color: w.text }}
        className="relative grid items-center gap-10 overflow-hidden rounded-[28px] border p-7 sm:p-10 md:grid-cols-[1.1fr_0.9fr] md:p-14"
      >
        {/* Brillo verde de fondo */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full blur-3xl"
          style={{ backgroundColor: w.volt, opacity: 0 }}
          animate={on ? { opacity: reduce ? 0.08 : [0.05, 0.12, 0.05] } : undefined}
          transition={{ duration: 6, repeat: reduce ? 0 : Infinity, ease: "easeInOut" }}
        />

        <motion.div
          className="relative"
          initial={reduce ? false : "hidden"}
          animate={on ? "show" : undefined}
          transition={{ staggerChildren: 0.09, delayChildren: 0.15 }}
        >
          <motion.span
            variants={item}
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium"
            style={{ backgroundColor: w.voltBg, color: w.volt }}
          >
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full opacity-75 motion-reduce:hidden" style={{ backgroundColor: w.volt }} />
              <span className="relative inline-flex size-1.5 rounded-full" style={{ backgroundColor: w.volt }} />
            </span>
            La app
          </motion.span>
          <motion.h2 variants={item} className="display mt-5 text-[clamp(2.2rem,4.4vw,3.4rem)] text-balance">
            Tu plan, <span style={{ color: w.volt }}>en el celular.</span>
          </motion.h2>
          <motion.p variants={item} className="mt-5 max-w-[40ch] text-[15px] leading-relaxed" style={{ color: w.text2 }}>
            Entrenás con Wodup. Cuando arrancás te paso el acceso y ahí ves todo lo que tenés que hacer.
          </motion.p>
          <ul className="mt-6 space-y-2.5 text-[15px]">
            {points.map((p) => (
              <motion.li key={p} variants={item} className="flex items-center gap-3">
                <span aria-hidden className="grid size-5 place-items-center rounded-full" style={{ backgroundColor: w.voltBg, color: w.volt }}>
                  <Check size={11} weight="bold" />
                </span>
                {p}
              </motion.li>
            ))}
          </ul>
          <motion.div variants={item} className="mt-8 flex flex-wrap gap-2.5">
            {stores.map(({ label, href, Icon }, i) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-[transform,filter] duration-300 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.97]"
                style={
                  i === 0
                    ? { backgroundColor: w.volt, borderColor: w.volt, color: w.voltInk }
                    : { backgroundColor: w.surface2, borderColor: w.border, color: w.text }
                }
              >
                <Icon size={18} weight="fill" />
                {label}
              </a>
            ))}
          </motion.div>
        </motion.div>

        <Phone reduce={reduce} />
      </motion.div>
    </section>
  );
}

/** Vista de ejemplo de un día en la app, animada. */
function Phone({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { once: true, amount: 0.5 }) || reduce;
  const [kg, setKg] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!on) return;
    if (reduce) {
      setKg(64);
      setDone(true);
      return;
    }
    const counter = animate(0, 64, { duration: 1.4, delay: 1.1, ease, onUpdate: (v) => setKg(Math.round(v)) });
    const t = setTimeout(() => setDone(true), 3300);
    return () => {
      counter.stop();
      clearTimeout(t);
    };
  }, [on, reduce]);

  return (
    <motion.div
      ref={ref}
      aria-hidden
      className="relative mx-auto w-full max-w-[290px]"
      initial={reduce ? false : { opacity: 0, y: 60, rotate: 4 }}
      animate={on ? { opacity: 1, y: 0, rotate: 0 } : undefined}
      transition={{ duration: 1.1, delay: 0.2, ease }}
    >
      <motion.div
        animate={on && !reduce ? { y: [0, -8, 0] } : undefined}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}
        className="rounded-[34px] border p-2.5 shadow-2xl shadow-black/50"
        style={{ backgroundColor: "#050506", borderColor: w.border }}
      >
        <motion.div
          className="rounded-[26px] p-5"
          style={{ backgroundColor: w.bg }}
          initial={reduce ? false : "hidden"}
          animate={on ? "show" : undefined}
          transition={{ staggerChildren: 0.14, delayChildren: 0.55 }}
        >
          <motion.div variants={card} className="flex items-end justify-between">
            <div>
              <p className="text-xs" style={{ color: w.text3 }}>Lunes</p>
              <p className="display mt-1 text-2xl tracking-[-0.04em]">Hoy</p>
            </div>
            <span className="mb-1 font-mono text-[10px] tracking-wider" style={{ color: w.volt }}>SEMANA 3</span>
          </motion.div>

          <div className="mt-4 space-y-2.5">
            <motion.div variants={card} className="rounded-2xl border p-3.5" style={{ backgroundColor: w.surface, borderColor: w.border }}>
              <p className="font-mono text-[10px] tracking-wider" style={{ color: w.text3 }}>ENTRADA EN CALOR</p>
              <p className="mt-1 text-sm">3 rondas · 10 air squat · 200 m run</p>
            </motion.div>

            <motion.div variants={card} className="rounded-2xl border p-3.5" style={{ backgroundColor: w.surface, borderColor: w.border }}>
              <p className="font-mono text-[10px] tracking-wider" style={{ color: w.text3 }}>FUERZA</p>
              <p className="mt-1 text-sm">Back squat 5 × 5 @ 80 %</p>
              <p className="mt-2 flex items-baseline justify-between text-sm" style={{ color: w.text2 }}>
                Tu peso
                <span className="display text-2xl tabular-nums tracking-[-0.04em]" style={{ color: w.volt }}>{kg} kg</span>
              </p>
              <div className="mt-2 h-1 overflow-hidden rounded-full" style={{ backgroundColor: w.surface2 }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: w.volt, width: reduce ? "80%" : "0%" }}
                  animate={on ? { width: "80%" } : undefined}
                  transition={{ duration: 1.4, delay: 1.1, ease }}
                />
              </div>
            </motion.div>

            <motion.div variants={card} className="rounded-2xl border p-3.5" style={{ backgroundColor: w.surface, borderColor: w.border }}>
              <p className="font-mono text-[10px] tracking-wider" style={{ color: w.text3 }}>WOD</p>
              <p className="mt-1 text-sm">AMRAP 12&apos; · 10 wall balls · 10 box jumps</p>
            </motion.div>

            <motion.div variants={card}>
              <motion.p
                className="flex items-center justify-center gap-1.5 rounded-full py-2.5 text-center text-sm font-semibold"
                initial={false}
                animate={
                  done
                    ? { backgroundColor: w.voltBg, color: w.volt, scale: reduce ? 1 : [0.94, 1] }
                    : { backgroundColor: w.volt, color: w.voltInk, scale: 1 }
                }
                transition={{ duration: 0.4, ease }}
              >
                {done ? (
                  <>
                    <Check size={14} weight="bold" /> Resultado cargado
                  </>
                ) : (
                  "Cargar resultado"
                )}
              </motion.p>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
