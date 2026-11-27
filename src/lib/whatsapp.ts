import type { PricedLine } from "./pricing";
import { formatCOP } from "./pricing";

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573000000000";

export function buildWhatsAppUrl(text: string, number: string = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

const MODE_LABEL = {
  RETAIL: "Precio al detal",
  WHOLESALE: "Precio mayorista (escala)",
  MIXED: "Mixta (detal + mayorista)",
} as const;

export function buildQuoteMessage(q: {
  code: string;
  customerName?: string | null;
  eventType?: string | null;
  guests?: number | null;
  lines: PricedLine[];
  total: number;
  mode: keyof typeof MODE_LABEL;
}) {
  const detail = q.lines
    .map((l) => {
      const tag = l.tier === "WHOLESALE" ? " (mayorista)" : "";
      return `• ${l.name} x${l.quantity}: ${formatCOP(l.unitPrice)} c/u${tag} = ${formatCOP(l.subtotal)}`;
    })
    .join("\n");

  return [
    `Hola, quiero confirmar mi cotización *${q.code}* en La Dulcería 🍬`,
    q.customerName ? `Nombre: ${q.customerName}` : null,
    q.eventType ? `Evento: ${q.eventType}` : null,
    q.guests ? `Asistentes: ${q.guests}` : null,
    "",
    "*Detalle:*",
    detail,
    "",
    `*Total estimado: ${formatCOP(q.total)}*`,
    `Modalidad: ${MODE_LABEL[q.mode]}`,
    "",
    "¿Me confirman disponibilidad y entrega? ¡Gracias!",
  ]
    .filter((line) => line !== null)
    .join("\n");
}