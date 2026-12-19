import { countryName, currencyOf, plans, priceOf, type Country } from "@/lib/plans";

/**
 * Avisa a Lucila por mail cuando alguien completa sus datos en el checkout.
 * Necesita RESEND_API_KEY y LEAD_EMAIL_TO; si faltan, no hace nada.
 */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return Response.json({ ok: false }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const text = (v: unknown, max: number) =>
    typeof v === "string" ? v.trim().slice(0, max) : "";
  const name = text(body?.name, 120);
  const email = text(body?.email, 200);
  const phone = text(body?.phone, 40);
  const country: Country = body?.country === "uy" ? "uy" : "ar";
  const plan = plans.find((p) => p.id === body?.plan);

  if (!plan || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_EMAIL_TO;
  if (!key || !to) return Response.json({ ok: true, sent: false });

  const price = `$${priceOf(plan, country)} ${currencyOf[country]} por mes`;
  const rows: [string, string][] = [
    ["Plan", plan.name],
    ["Precio", price],
    ["País", countryName[country]],
    ["Nombre", name],
    ["Mail", email],
    ["WhatsApp", phone],
  ];
  const esc = (s: string) =>
    s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const html = `
    <p>Alguien completó sus datos en la página y pasó al paso de pago. Todavía puede no haber pagado: fijate en Mercado Pago.</p>
    <table cellpadding="6" style="border-collapse:collapse">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="color:#666">${k}</td><td><strong>${esc(v)}</strong></td></tr>`,
        )
        .join("")}
    </table>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.LEAD_EMAIL_FROM || "Wonder Program <onboarding@resend.dev>",
      to: [to],
      reply_to: [email],
      subject: `Nuevo contacto: ${name} · ${plan.name}`,
      html,
    }),
  });

  if (!res.ok) {
    console.error("lead email failed", res.status, await res.text());
    return Response.json({ ok: false }, { status: 502 });
  }
  return Response.json({ ok: true, sent: true });
}
