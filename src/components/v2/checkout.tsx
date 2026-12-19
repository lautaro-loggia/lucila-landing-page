"use client";

import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  LockSimple,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import { animate, useReducedMotion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import {
  countryName,
  currencyOf,
  plans,
  priceOf,
  type Country,
  type Plan,
} from "@/lib/plans";
import { whatsappLink } from "@/lib/site";
import { Flag } from "./flags";
import { setSmoothScroll } from "./smooth-scroll";

/** Precio que cuenta hasta el nuevo valor cuando cambia (ej. "40.000" → "1.600"). */
function AnimatedPrice({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  const reduce = useReducedMotion();
  // El texto lo maneja la animación: React solo pone el valor inicial.
  const [initial] = useState(value);
  useEffect(() => {
    const el = ref.current;
    const from = Number(prev.current.replace(/\./g, ""));
    const to = Number(value.replace(/\./g, ""));
    prev.current = value;
    if (!el || reduce || from === to) {
      if (el) el.textContent = value;
      return;
    }
    const fmt = (n: number) => Math.round(n).toLocaleString("es-AR");
    const c = animate(from, to, {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (n) => (el.textContent = fmt(n)),
    });
    return () => c.stop();
  }, [value, reduce]);
  return (
    <span ref={ref} className="tabular-nums">
      {initial}
    </span>
  );
}

/** Datos que se guardan antes de ir a pagar, para la página de gracias. */
export const CHECKOUT_KEY = "wonder-checkout";
export type CheckoutData = {
  plan: string;
  name: string;
  email: string;
  phone: string;
  country: Country;
};

const field =
  "h-12 w-full rounded-xl border border-ink/12 bg-sand px-4 text-base text-ink outline-none transition-colors placeholder:text-taupe focus:border-clay";

const CheckoutContext = createContext<(planId: string) => void>(() => {});

/** Abre el checkout de un plan. */
export const useCheckout = () => useContext(CheckoutContext);

// Uruguay si el navegador está en hora de Montevideo; si no, Argentina.
const guessCountry = (): Country => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ===
      "America/Montevideo"
      ? "uy"
      : "ar";
  } catch {
    return "ar";
  }
};

/**
 * Checkout de los planes en dos pasos: primero los datos de la persona, sin mostrar el precio;
 * después el país (define la moneda), el total y el pago.
 * Si el plan tiene link de Mercado Pago para ese país, va a pagar; si no, sigue por WhatsApp.
 */
export function CheckoutProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  const [plan, setPlan] = useState<Plan>(plans[0]);
  const [country, setCountry] = useState<Country>("ar");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [step, setStep] = useState<"datos" | "pago">("datos");
  const panel = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const lastLead = useRef("");

  const open = useCallback((planId: string) => {
    setPlan(plans.find((p) => p.id === planId) ?? plans[0]);
    setCountry(guessCountry());
    setStep("datos");
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    setSmoothScroll(false);
  }, []);

  const unlock = () => {
    if (document.querySelector("dialog[open]")) return;
    document.documentElement.style.overflow = "";
    setSmoothScroll(true);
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

  const price = priceOf(plan, country);
  const currency = currencyOf[country];
  const payLink = plan.payLinks[country];

  const goTo = (next: "datos" | "pago") => {
    flushSync(() => setStep(next));
    panel.current?.scrollTo({ top: 0 });
    title.current?.focus({ preventScroll: true });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step === "datos") {
      // Avisa a Lucila aunque la persona no termine de pagar (una vez por mismos datos).
      const lead = JSON.stringify({ plan: plan.id, ...form, country });
      if (lead !== lastLead.current) {
        lastLead.current = lead;
        fetch("/api/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: lead,
          keepalive: true,
        }).catch(() => {});
      }
      return goTo("pago");
    }
    const data: CheckoutData = { plan: plan.id, ...form, country };
    if (payLink) {
      try {
        localStorage.setItem(CHECKOUT_KEY, JSON.stringify(data));
      } catch {}
      window.location.href = payLink;
      return;
    }
    const text = [
      `¡Hola Lucila! Quiero contratar el plan ${plan.name} ($${price} ${currency} por mes).`,
      "",
      `Nombre: ${form.name}`,
      `Mail: ${form.email}`,
      `WhatsApp: ${form.phone}`,
      `País: ${countryName[country]}`,
      "",
      country === "uy" ? "¿Me pasás los datos para la transferencia?" : "¿Cómo hago el pago?",
    ].join("\n");
    window.open(whatsappLink(text), "_blank", "noopener");
  };

  return (
    <CheckoutContext.Provider value={open}>
      {children}

      <dialog
        ref={dialog}
        aria-labelledby="checkout-title"
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={unlock}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="contact-form m-0 mt-auto w-full max-w-none overscroll-contain bg-transparent p-0 text-ink backdrop:bg-[#05030f]/70 backdrop:backdrop-blur-sm md:m-auto md:max-w-3xl"
      >
        <div
          ref={panel}
          className="relative flex max-h-[92svh] flex-col overflow-y-auto rounded-t-[28px] border border-ink/10 bg-shell md:grid md:grid-cols-[1fr_0.85fr] md:overflow-hidden md:rounded-[28px]"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar"
            className="absolute top-3 right-3 z-10 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-sand/70 text-white backdrop-blur transition-colors hover:bg-sand"
          >
            <X size={18} weight="bold" />
          </button>

          {/* Resumen del plan (en mobile arriba, en desktop a la derecha) */}
          <aside className="flex flex-col bg-blush/40 md:order-2 md:overflow-y-auto">
            <div className="relative aspect-[16/7] shrink-0 overflow-hidden bg-blush md:aspect-[4/3]">
              <Image
                src={plan.src}
                alt=""
                fill
                quality={75}
                sizes="(min-width: 768px) 340px, 100vw"
                className={`object-cover ${plan.pos}`}
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-[11px] tracking-[0.14em] text-taupe uppercase">
                Tu plan
              </p>
              <p className="display mt-1.5 text-[26px] leading-[1.05]">
                {plan.name}
              </p>
              <p
                className={`mt-1 text-xs text-cream ${step === "pago" ? "mb-5" : ""}`}
              >
                {plan.role}
              </p>
              {step === "pago" && (
                <div className="mt-auto flex items-end justify-between gap-3 border-t border-ink/10 pt-4">
                  <span className="text-sm text-cocoa">Total por mes</span>
                  <span className="text-right">
                    <span className="display text-[30px] leading-none">
                      $<AnimatedPrice value={price} />
                    </span>
                    <span className="ml-1.5 inline-flex items-center gap-1 text-xs text-taupe">
                      <Flag country={country} className="h-[10px] w-[15px]" />
                      {currency}
                    </span>
                  </span>
                </div>
              )}
            </div>
          </aside>

          {/* Datos */}
          <form
            onSubmit={submit}
            className="flex flex-col p-6 sm:p-8 md:order-1 md:overflow-y-auto"
          >
            <h2
              ref={title}
              tabIndex={-1}
              id="checkout-title"
              className="display text-[30px] leading-[1.05] outline-none"
            >
              {step === "datos" ? "Empezá hoy" : "Último paso"}
            </h2>
            <p className="mt-2 text-sm text-cocoa">
              {step === "datos"
                ? "Completá tus datos para contratar el plan."
                : "Elegí desde dónde pagás y confirmá."}
            </p>

            {step === "datos" ? (
              <div className="mt-6 flex flex-col gap-2.5">
                <input
                  required
                  type="text"
                  name="nombre"
                  autoComplete="name"
                  aria-label="Nombre y apellido"
                  placeholder="Nombre y apellido"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className={field}
                />
                <input
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  aria-label="Mail"
                  placeholder="Mail"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  className={field}
                />
                <input
                  required
                  type="tel"
                  name="whatsapp"
                  autoComplete="tel"
                  aria-label="WhatsApp"
                  placeholder="WhatsApp (con código de país)"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  className={field}
                />
              </div>
            ) : (
              <>
                <fieldset className="mt-6">
                  <legend className="text-xs text-taupe">
                    ¿Desde dónde pagás?
                  </legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(["ar", "uy"] as const).map((c) => (
                      <label
                        key={c}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors ${
                          country === c
                            ? "border-clay bg-clay/15 text-ink"
                            : "border-ink/12 text-cocoa hover:border-ink/30"
                        }`}
                      >
                        <input
                          type="radio"
                          name="pais"
                          value={c}
                          checked={country === c}
                          onChange={() => setCountry(c)}
                          className="sr-only"
                        />
                        <span className="flex items-center gap-2.5">
                          <Flag country={c} />
                          {countryName[c]}
                        </span>
                        <span className="text-xs text-taupe">
                          {currencyOf[c]}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="mt-4 flex items-start justify-between gap-4 rounded-xl border border-ink/12 px-4 py-3 text-sm">
                  <div className="min-w-0 text-cocoa">
                    <p className="truncate text-ink">{form.name}</p>
                    <p className="mt-0.5 truncate">{form.email}</p>
                    <p className="mt-0.5 truncate">{form.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => goTo("datos")}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs text-cream underline-offset-4 hover:underline"
                  >
                    <ArrowLeft size={13} weight="bold" />
                    Editar
                  </button>
                </div>
              </>
            )}

            <button
              type="submit"
              className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-clay px-5 py-3.5 text-sm font-medium text-white transition-[transform,background-color] duration-300 hover:bg-cream hover:text-sand active:scale-[0.98]"
            >
              {step === "datos" ? (
                <>
                  Continuar
                  <ArrowRight size={16} weight="bold" />
                </>
              ) : payLink ? (
                <>
                  Ir a pagar ${price} {currency}
                  <ArrowRight size={16} weight="bold" />
                </>
              ) : (
                <>
                  <WhatsappLogo size={18} weight="fill" />
                  Continuar por WhatsApp
                </>
              )}
            </button>
            {step === "pago" && (
              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-taupe">
                {payLink ? (
                  <>
                    <LockSimple size={13} weight="bold" />
                    Pagás seguro con Mercado Pago.
                  </>
                ) : (
                  country === "uy"
                    ? "Le llegan tus datos a Lucila y te pasa los datos para la transferencia."
                    : "Le llegan tus datos a Lucila y te pasa cómo pagar."
                )}
              </p>
            )}
          </form>
        </div>
      </dialog>
    </CheckoutContext.Provider>
  );
}
