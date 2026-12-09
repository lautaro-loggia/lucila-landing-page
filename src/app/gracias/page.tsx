import type { Metadata } from "next";
import { Thanks } from "@/components/v2/thanks";

// Página de vuelta de Mercado Pago: no tiene que aparecer en Google
export const metadata: Metadata = {
  title: "¡Gracias! | Wonder Program",
  robots: { index: false, follow: false },
};

export default function GraciasPage() {
  return <Thanks />;
}
