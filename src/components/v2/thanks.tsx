"use client";

import Link from "next/link";
import { WhatsappLogo } from "@phosphor-icons/react";
import confetti from "canvas-confetti";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useSyncExternalStore } from "react";
import { countryName, currencyOf, plans, priceOf } from "@/lib/plans";
import { whatsappLink } from "@/lib/site";
import { CHECKOUT_KEY, type CheckoutData } from "./checkout";
import { PlanTicket } from "./plan-ticket";

const read = (): string | null => {
  try {
    // Vista de prueba: /gracias?demo=crossfit&pais=uy muestra la tarjeta sin pasar por el pago
    const q = new URLSearchParams(window.location.search);
    const demo = q.get("demo");
    if (demo) {
      return JSON.stringify({
        plan: demo,
        name: q.get("nombre") ?? "",
        email: "",
        phone: "",
        country: q.get("pais") === "uy" ? "uy" : "ar",
      });
    }
    return localStorage.getItem(CHECKOUT_KEY);
  } catch {
    return null;
  }
};

const colors = ["#9d63f7", "#c4a8ff", "#efebfb", "#ffffff", "#f6c453"];

/** Un estallido suave al centro y uno chico desde cada costado. */
function celebrate() {
  const base = {
    colors,
    ticks: 220,
    gravity: 0.9,
    scalar: 0.95,
    disableForReducedMotion: true,
  };
  confetti({
    ...base,
    particleCount: 45,
    spread: 80,
    startVelocity: 38,
    origin: { x: 0.5, y: 0.45 },
  });
  const t = setTimeout(() => {
    confetti({
      ...base,
      particleCount: 20,
      angle: 60,
      spread: 55,
      startVelocity: 50,
      origin: { x: 0, y: 0.75 },
    });
    confetti({
      ...base,
      particleCount: 20,
      angle: 120,
      spread: 55,
      startVelocity: 50,
      origin: { x: 1, y: 0.75 },
    });
  }, 250);
  return () => {
    clearTimeout(t);
    confetti.reset();
  };
}

const ease = [0.22, 1, 0.36, 1] as const;

/** Página a la que vuelve Mercado Pago después del pago. Pide avisarle a Lucila para arrancar. */
export function Thanks() {
  // Los datos los guardó el checkout antes de ir a pagar; en el servidor no existen
  const raw = useSyncExternalStore(
    () => () => {},
    read,
    () => null,
  );

  let data: CheckoutData | null = null;
  try {
    data = raw ? (JSON.parse(raw) as CheckoutData) : null;
  } catch {}
  const reduce = useReducedMotion();
  useEffect(() => {
    let stop = () => {};
    const t = setTimeout(() => (stop = celebrate()), 350);
    return () => {
      clearTimeout(t);
      stop();
    };
  }, []);
  // Cada bloque entra de abajo, uno tras otro
  const rise = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18, filter: "blur(6px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 0.7, ease, delay: 0.1 + i * 0.12 },
        };

  const plan = plans.find((p) => p.id === data?.plan);
  const firstName = data?.name.trim().split(/\s+/)[0];

  const text =
    plan && data
      ? [
          `¡Hola Lucila! Ya pagué el plan ${plan.name} ($${priceOf(plan, data.country)} ${currencyOf[data.country]} por mes).`,
          "",
          `Nombre: ${data.name}`,
          `Mail: ${data.email}`,
          `WhatsApp: ${data.phone}`,
          `País: ${countryName[data.country]}`,
        ].join("\n")
      : "¡Hola Lucila! Ya pagué mi plan de Wonder Program.";

  return (
    <main className="mx-auto flex min-h-svh max-w-[560px] flex-col items-center justify-center px-5 py-12 text-center">
      <motion.span
        {...rise(0)}
        className="rounded-full bg-blush px-3 py-1 text-xs text-ink"
      >
        Pago recibido
      </motion.span>
      <motion.h1
        {...rise(1)}
        className="display mt-6 text-[clamp(2.4rem,7vw,3.6rem)] leading-[1.02] text-ink"
      >
        ¡Gracias{firstName ? `, ${firstName}` : ""}!
        <br />
        <span className="ital">Ya sos parte.</span>
      </motion.h1>
      {plan && data && (
        <motion.div
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0, y: 40, rotate: -4, scale: 0.92 },
                animate: { opacity: 1, y: 0, rotate: 0, scale: 1 },
                transition: {
                  type: "spring",
                  stiffness: 140,
                  damping: 16,
                  delay: 0.45,
                },
              })}
          className="mt-7"
        >
          <PlanTicket plan={plan} country={data.country} />
        </motion.div>
      )}
      <motion.p
        {...rise(4)}
        className="mt-6 text-[15px] leading-relaxed text-cocoa"
      >
        Escribime y coordinamos el arranque de tu plan.
      </motion.p>
      <motion.a
        {...rise(5)}
        href={whatsappLink(text)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-clay px-6 py-3.5 text-[15px] font-medium text-white transition-[background-color,transform] duration-300 hover:bg-cream hover:text-sand active:scale-[0.97]"
      >
        <WhatsappLogo size={18} weight="fill" />
        Escribime por WhatsApp
      </motion.a>
      <motion.div {...rise(6)}>
        <Link
          href="/"
          className="mt-5 text-sm text-taupe underline-offset-4 hover:text-ink hover:underline"
        >
          Volver a la página
        </Link>
      </motion.div>
    </main>
  );
}
