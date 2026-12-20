import type { ProgramChoice } from "@/components/v2/contact-form";

export type Country = "ar" | "uy";

export type Plan = {
  id: string;
  name: string;
  role: string;
  body: string;
  details: string;
  tags: string[];
  /** Precio mensual, ya formateado (sin el signo $). */
  price: { ars: string; uyu: string };
  src: string;
  pos: string;
  choice: ProgramChoice;
  /** Link de Mercado Pago por país. Uruguay no tiene: va por WhatsApp y paga por transferencia. */
  payLinks: Partial<Record<Country, string>>;
};

export const currencyOf: Record<Country, "ARS" | "UYU"> = { ar: "ARS", uy: "UYU" };
export const countryName: Record<Country, string> = { ar: "Argentina", uy: "Uruguay" };
export const priceOf = (p: Plan, c: Country) => (c === "ar" ? p.price.ars : p.price.uyu);

// Planes y precios mensuales de Lucila (Argentina en ARS, Uruguay en UYU). Si cambian, se editan acá.
export const plans: Plan[] = [
  {
    id: "crossfit",
    name: "CrossFit Program",
    role: "Nivel 1 · Nivel 2 · Nivel 3",
    body: "Fuerza, gimnásticos y capacidad aeróbica. Con una encuesta inicial vemos en qué nivel arrancás.",
    details:
      "Un programa para mejorar tu rendimiento, desarrollar tu fuerza, potenciar tus habilidades gimnásticas y aumentar tu capacidad aeróbica. Antes de empezar hacemos una encuesta inicial para saber en qué nivel arrancás.",
    tags: ["Nivel 1 · bases", "Nivel 2 · rendimiento", "Nivel 3 · avanzado"],
    price: { ars: "40.000", uyu: "1.600" },
    src: "/images/crossfit.jpg",
    pos: "object-[50%_30%]",
    choice: "CrossFit",
    // Link de pago de Mercado Pago Argentina. Si queda vacío, el checkout sigue por WhatsApp.
    payLinks: { ar: "https://mpago.la/2Ja8meC" },
  },
  {
    id: "home-training",
    name: "Home training",
    role: "Entrená desde donde estés",
    body: "En casa, con o sin materiales. Ideal para empezar, retomar o mantener tu rutina.",
    details:
      "Para entrenar en casa, con o sin materiales y sin gimnasio. Trabajamos fuerza, resistencia, movilidad y condición física con entrenamientos accesibles y progresivos. Ideal para empezar, retomar o mantener una rutina activa.",
    tags: ["Con o sin materiales", "Progresivo"],
    price: { ars: "40.000", uyu: "1.600" },
    src: "/images/home.jpg",
    pos: "object-[50%_45%]",
    choice: "Home training",
    // Link de pago de Mercado Pago Argentina. Si queda vacío, el checkout sigue por WhatsApp.
    payLinks: { ar: "https://mpago.la/1J2U7eb" },
  },
  {
    id: "personalizado",
    name: "Personalizado 1:1",
    role: "Una planificación solo para vos",
    body: "Un plan según tus objetivos y tu tiempo. Arrancamos con una videollamada para conocernos.",
    details:
      "Un plan creado según tus objetivos, experiencia, disponibilidad y necesidades. Empezamos con una videollamada para conocernos y entender qué querés lograr: fuerza, composición corporal, rendimiento deportivo o sumar el entrenamiento a tu rutina.",
    tags: ["Videollamada inicial", "A tu medida"],
    price: { ars: "65.000", uyu: "2.400" },
    src: "/images/personalizado.jpg",
    pos: "object-[50%_24%]",
    choice: "Personalizado 1:1",
    // Link de pago de Mercado Pago Argentina. Si queda vacío, el checkout sigue por WhatsApp.
    payLinks: { ar: "https://mpago.la/1RqGMpT" },
  },

];
