"use client";

import Link from "next/link";
import { WhatsappLogo } from "@phosphor-icons/react";
import { useSyncExternalStore } from "react";
import { countryName, currencyOf, plans, priceOf } from "@/lib/plans";
import { whatsappLink } from "@/lib/site";
import { CHECKOUT_KEY, type CheckoutData } from "./checkout";

const read = (): string | null => {
  try {
    return localStorage.getItem(CHECKOUT_KEY);
  } catch {
    return null;
  }
};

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
    <main className="mx-auto flex min-h-svh max-w-[560px] flex-col items-center justify-center px-5 py-20 text-center">
      <span className="rounded-full bg-blush px-3 py-1 text-xs text-ink">
        Pago recibido
      </span>
      <h1 className="display mt-6 text-[clamp(2.4rem,7vw,3.6rem)] leading-[1.02] text-ink">
        ¡Gracias{firstName ? `, ${firstName}` : ""}!
        <br />
        <span className="ital">Ya sos parte.</span>
      </h1>
      <p className="mt-5 text-[15px] leading-relaxed text-cocoa">
        {plan ? `Contrataste ${plan.name}. ` : ""}
        Mandale un mensaje a Lucila para coordinar el arranque de tu plan.
      </p>
      <a
        href={whatsappLink(text)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-clay px-6 py-3.5 text-[15px] font-medium text-white transition-[background-color,transform] duration-300 hover:bg-cream hover:text-sand active:scale-[0.97]"
      >
        <WhatsappLogo size={18} weight="fill" />
        Avisarle a Lucila
      </a>
      <Link
        href="/"
        className="mt-5 text-sm text-taupe underline-offset-4 hover:text-ink hover:underline"
      >
        Volver a la página
      </Link>
    </main>
  );
}
