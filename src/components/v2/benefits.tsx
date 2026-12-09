"use client";

import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";
import { ContactButton, type ProgramChoice } from "./contact-form";
import { setSmoothScroll } from "./smooth-scroll";
import { Reveal, SectionHead, ease } from "./ui";

const benefits = [
  {
    title: "Fuerza real",
    body: "Progresiones de fuerza bien medidas para que levantes más, semana a semana y sin lesionarte.",
    src: "/images/musculacion.jpg",
  },
  {
    title: "Técnica sólida",
    body: "Cada movimiento con su progresión: olímpicos, gimnásticos y básicos hechos como corresponde.",
    src: "/images/hero.jpg",
  },
  {
    title: "Más motor",
    body: "Engine y acondicionamiento para aguantar los WODs largos y terminar entero.",
    src: "/images/bici.jpg",
  },
  {
    title: "Constancia",
    body: "Un plan claro cada semana: sabés qué hacer cada día y dejás de improvisar.",
    src: "/images/sobre-mi.jpg",
  },
  {
    title: "Desde donde estés",
    body: "En tu box, tu gimnasio o tu casa, en cualquier país y con el material que tengas.",
    src: "/images/home.jpg",
  },
];

/** Video del festejo en SouthFit: se reproduce solo mientras está en pantalla. */
function BenefitsVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView, reduce]);
  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      src="/video/southfit.mp4"
      poster="/video/southfit-poster.jpg"
      muted
      loop
      playsInline
      preload="none"
      controls={!!reduce}
      aria-label="Video de Lucila festejando su victoria en SouthFit 2026"
    />
  );
}

/** Lista acordeón que avanza sola; avanza sola mientras está en pantalla. */
export function Benefits() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || paused || reduce) return;
    const id = setTimeout(() => setI((v) => (v + 1) % benefits.length), 4500);
    return () => clearTimeout(id);
  }, [i, inView, paused, reduce]);

  return (
    <section aria-label="Beneficios" className="mx-auto max-w-[1180px] px-5 pb-32 sm:pb-40">
      <SectionHead
        chip="Beneficios"
        title={
          <>
            Lo que <span className="ital">Wonder</span> hace por vos.
          </>
        }
        aside="Un plan serio, pensado por una atleta élite — para tu cuerpo y para tu cabeza."
      />
      <div
        ref={ref}
        className="mt-14 grid gap-10 md:grid-cols-[0.85fr_1fr] md:gap-14"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <ol className="flex flex-col">
          {benefits.map((b, n) => {
            const on = n === i;
            return (
              <li key={b.title} className="border-t border-ink/12 last:border-b">
                <button
                  type="button"
                  onClick={() => setI(n)}
                  aria-expanded={on}
                  className="flex w-full items-baseline gap-5 py-5 text-left"
                >
                  <span className={`text-xs tabular-nums transition-colors ${on ? "text-ink" : "text-taupe/60"}`}>
                    {String(n + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`display text-[clamp(1.6rem,2.8vw,2.3rem)] transition-colors duration-500 ${
                      on ? "text-ink" : "text-taupe/45 hover:text-taupe"
                    }`}
                  >
                    {b.title}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {on ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[40ch] pb-6 pl-10 text-[15px] leading-relaxed text-cocoa">{b.body}</p>
                      {!paused && !reduce ? (
                        <motion.span
                          key={i}
                          aria-hidden
                          className="mb-[-1px] block h-px origin-left bg-ink"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: inView ? 1 : 0 }}
                          transition={{ duration: 4.5, ease: "linear" }}
                        />
                      ) : null}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>

        <Reveal className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-blush md:aspect-auto md:min-h-[560px]">
          <BenefitsVideo />
          <span className="absolute bottom-5 left-5 rounded-full bg-shell/90 px-3 py-1 text-xs backdrop-blur">
            Campeona SouthFit 2026
          </span>
        </Reveal>
      </div>
    </section>
  );
}

// Precios mensuales de Lucila (Argentina en ARS, Uruguay en UYU). Si cambian, se editan acá.
const programs = [
  {
    name: "CrossFit Program",
    role: "Nivel 1 · Nivel 2 · Nivel 3",
    body: "Fuerza, gimnásticos y capacidad aeróbica. Con una encuesta inicial vemos en qué nivel arrancás.",
    details:
      "Un programa para mejorar tu rendimiento, desarrollar tu fuerza, potenciar tus habilidades gimnásticas y aumentar tu capacidad aeróbica. Antes de empezar hacemos una encuesta inicial para saber en qué nivel arrancás.",
    tags: ["Nivel 1 · bases", "Nivel 2 · rendimiento", "Nivel 3 · avanzado"],
    price: { ars: "40.000", uyu: "1.600" },
    src: "/images/crossfit.jpg",
    pos: "object-[50%_30%]",
    choice: "CrossFit" as ProgramChoice,
  },
  {
    name: "Home training",
    role: "Entrená desde donde estés",
    body: "En casa, con o sin materiales. Ideal para empezar, retomar o mantener tu rutina.",
    details:
      "Para entrenar en casa, con o sin materiales y sin gimnasio. Trabajamos fuerza, resistencia, movilidad y condición física con entrenamientos accesibles y progresivos. Ideal para empezar, retomar o mantener una rutina activa.",
    tags: ["Con o sin materiales", "Progresivo"],
    price: { ars: "40.000", uyu: "1.600" },
    src: "/images/home.jpg",
    pos: "object-[50%_45%]",
    choice: "Home training" as ProgramChoice,
  },
  {
    name: "Personalizado 1:1",
    role: "Una planificación solo para vos",
    body: "Un plan según tus objetivos y tu tiempo. Arrancamos con una videollamada para conocernos.",
    details:
      "Un plan creado según tus objetivos, experiencia, disponibilidad y necesidades. Empezamos con una videollamada para conocernos y entender qué querés lograr: fuerza, composición corporal, rendimiento deportivo o sumar el entrenamiento a tu rutina.",
    tags: ["Videollamada inicial", "A tu medida"],
    price: { ars: "65.000", uyu: "2.400" },
    src: "/images/personalizado.jpg",
    pos: "object-[50%_24%]",
    choice: "Personalizado 1:1" as ProgramChoice,
  },
];

type Program = (typeof programs)[number];

function Prices({ p, size = 30 }: { p: Program; size?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 border-t border-ink/10 pt-5">
      {[
        { country: "Argentina", amount: p.price.ars, currency: "ARS" },
        { country: "Uruguay", amount: p.price.uyu, currency: "UYU" },
      ].map((c) => (
        <div key={c.country}>
          <p className="text-[11px] tracking-[0.14em] text-taupe uppercase">{c.country}</p>
          <p className="display mt-1.5 leading-none whitespace-nowrap text-ink" style={{ fontSize: size }}>
            ${c.amount}
          </p>
          <p className="mt-1 text-xs text-taupe">{c.currency} por mes</p>
        </div>
      ))}
    </div>
  );
}

const ctaClass =
  "flex w-full cursor-pointer items-center justify-center rounded-full bg-clay px-5 py-3 text-sm font-medium text-white transition-[transform,background-color] duration-300 hover:bg-cream hover:text-sand active:scale-[0.98]";

/**
 * Tarjeta de un plan. Al tocarla abre un modal con el detalle completo.
 * El modal es un <dialog> nativo (foco atrapado, Escape cierra) y reusa la animación del formulario.
 */
function ProgramCard({ p, n }: { p: Program; n: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  const titleId = `plan-${n}-titulo`;

  const unlock = () => {
    // Si se cerró para abrir el formulario, la página sigue bloqueada
    if (document.querySelector("dialog[open]")) return;
    document.documentElement.style.overflow = "";
    setSmoothScroll(true);
  };

  const open = () => {
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    setSmoothScroll(false);
  };

  const close = () => {
    const el = dialog.current;
    if (!el?.open || el.classList.contains("closing")) return;
    const finish = () => {
      if (!el.classList.contains("closing")) return;
      el.classList.remove("closing");
      el.close();
    };
    if (reduce) return el.close();
    el.classList.add("closing");
    el.addEventListener("animationend", finish, { once: true });
    setTimeout(finish, 400);
  };

  return (
    <Reveal delay={n * 0.08} className="h-full">
      <article
        onClick={open}
        className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[24px] bg-shell ring-1 ring-ink/8 transition-shadow duration-300 hover:ring-clay/40"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-blush md:aspect-[4/3]">
          <Image
            src={p.src}
            alt=""
            fill
            quality={80}
            sizes="(min-width: 768px) 33vw, 100vw"
            className={`object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] motion-reduce:transition-none ${p.pos}`}
          />
          <span className="absolute top-4 left-4 rounded-full bg-sand/60 px-2.5 py-1 text-[11px] text-white backdrop-blur">
            {String(n + 1).padStart(2, "0")}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-6">
          <h3 className="display text-[28px] leading-[1.05] text-ink">{p.name}</h3>
          <p className="mt-1.5 text-xs text-cream">{p.role}</p>
          <p className="mt-4 text-sm leading-relaxed text-cocoa">{p.body}</p>
          <button
            type="button"
            aria-haspopup="dialog"
            className="mt-4 inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs text-cream underline-offset-4 hover:underline"
          >
            Ver detalles <span aria-hidden>+</span>
          </button>
          <div className="mt-auto pt-6">
            <Prices p={p} />
            <ContactButton program={p.choice} className={`mt-6 ${ctaClass}`}>
              Quiero este →
            </ContactButton>
          </div>
        </div>
      </article>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={unlock}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="contact-form m-0 mt-auto w-full max-w-none overscroll-contain bg-transparent p-0 text-ink backdrop:bg-[#05030f]/70 backdrop:backdrop-blur-sm md:m-auto md:max-w-xl"
      >
        <div className="flex max-h-[90svh] flex-col overflow-y-auto rounded-t-[28px] border border-ink/10 bg-shell md:rounded-[28px]">
          <div className="relative aspect-[16/9] shrink-0 overflow-hidden bg-blush md:aspect-[5/2]">
            <Image src={p.src} alt="" fill quality={80} sizes="(min-width: 768px) 576px, 100vw" className={`object-cover ${p.pos}`} />
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar"
              className="absolute top-3 right-3 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-sand/70 text-white backdrop-blur transition-colors hover:bg-sand"
            >
              <X size={18} weight="bold" />
            </button>
          </div>
          <div className="p-6 sm:p-8">
            <h3 id={titleId} className="display text-[34px] leading-[1.05] text-ink">
              {p.name}
            </h3>
            <p className="mt-1.5 text-xs text-cream">{p.role}</p>
            <p className="mt-5 text-[15px] leading-relaxed text-cocoa">{p.details}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {p.tags.map((t) => (
                <span key={t} className="rounded-full bg-blush px-3 py-1 text-xs text-ink">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-7">
              <Prices p={p} size={34} />
            </div>
            <ContactButton
              program={p.choice}
              onClick={() => dialog.current?.close()}
              className={`mt-7 ${ctaClass}`}
            >
              Quiero este →
            </ContactButton>
          </div>
        </div>
      </dialog>
    </Reveal>
  );
}

/** Los tres planes lado a lado (en mobile, uno debajo del otro) para compararlos de un vistazo. */
export function Programs() {
  return (
    <section id="programas" aria-label="Programas" className="mx-auto max-w-[1180px] px-5 pb-32 sm:pb-40">
      <SectionHead
        chip="Programas"
        title={
          <>
            Elegí cómo
            <br />
            <span className="ital">querés entrenar.</span>
          </>
        }
        aside="Cada persona tiene un punto de partida diferente. Elegí el programa ideal para vos."
      />
      <div className="mt-14 grid items-start gap-4 md:grid-cols-3 md:items-stretch md:gap-5">
        {programs.map((p, n) => (
          <ProgramCard key={p.name} p={p} n={n} />
        ))}
      </div>
    </section>
  );
}
