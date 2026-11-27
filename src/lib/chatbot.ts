import { BUSINESS } from "./business";
import { formatMXN } from "./pricing";
import type { ChatProduct, ChatReply } from "./types";

const MENU = ["Ver catálogo", "Precios al mayoreo", "Envío", "Hacer pedido"];

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const STOP = new Set([
  "de", "la", "el", "los", "las", "un", "una", "unos", "unas", "con", "sin", "y", "o",
  "para", "por", "en", "que", "del", "al", "me", "te", "mi", "tu", "su", "quiero",
  "quisiera", "busco", "dame", "muestrame", "tienen", "tiene", "hay", "algo", "precio",
  "precios", "cuanto", "cuesta", "costo", "valor", "ver", "favor", "hola", "tienes",
]);

function searchProducts(text: string, products: ChatProduct[]) {
  const words = text.split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w));
  if (!words.length) return [];

  return products
    .map((p) => {
      const hay = norm(`${p.name} ${p.category} ${p.description ?? ""}`);
      return { p, score: words.filter((w) => hay.includes(w)).length };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.p);
}

function wholesaleReply(products: ChatProduct[]): ChatReply {
  const withTiers = products.filter((p) => p.tiers.length > 0).slice(0, 5);
  if (!withTiers.length) {
    return { text: "Por ahora no tenemos escalas publicadas.", quickReplies: MENU };
  }
  const lines = withTiers.map(
    (p) =>
      `• ${p.name}: ` +
      p.tiers.map((t) => `desde ${t.minQty} u. → ${formatMXN(t.unitPrice)} c/u`).join(" · "),
  );
  return {
    text: `💰 Precios al mayoreo (según la cantidad de cada producto):\n\n${lines.join("\n")}\n\n¿Cuál te interesa?`,
    quickReplies: ["Hacer pedido", "Ver catálogo"],
  };
}

export function answerChat(raw: string, products: ChatProduct[]): ChatReply {
  const t = norm(raw).replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  const has = (re: RegExp) => re.test(t);
  const categories = [...new Set(products.map((p) => p.category))];

  if (has(/\b(mayoreo|mayor|mayoristas?|volumen|escalas?|descuentos?|por caja|al por)\b/)) {
    return wholesaleReply(products);
  }
  if (has(/\b(envio|envios|enviar|domicilio|entregas?|entregan)\b/)) {
    return { text: BUSINESS.shipping, quickReplies: ["Precios al mayoreo", "Ver catálogo"] };
  }
  if (has(/\b(horarios?|abren|cierran|atienden)\b/)) {
    return { text: `🕒 ${BUSINESS.hours}`, quickReplies: MENU };
  }
  if (has(/\b(ubicacion|direccion|donde estan|donde se encuentran|mapa)\b/)) {
    return { text: `📍 ${BUSINESS.address}`, quickReplies: MENU };
  }
  if (has(/\b(pagos?|pagar|tarjeta|transferencia|oxxo|efectivo)\b/)) {
    return { text: BUSINESS.payments, quickReplies: MENU };
  }
  if (has(/\b(eventos?|fiestas?|cumpleanos|boda|bodas|baby shower|pinatas?)\b/)) {
    return { text: BUSINESS.events, quickReplies: ["Ver catálogo", "Hacer pedido"] };
  }
  if (has(/\b(catalogo|menu|productos|ver todo|categorias)\b/)) {
    return {
      text: "Estas son nuestras categorías 👇\n" + categories.map((c) => `• ${c}`).join("\n") + "\n\n¿Cuál te interesa?",
      quickReplies: categories,
    };
  }

  const matches = searchProducts(t, products);
  if (matches.length) {
    return {
      text: matches.length === 1 ? "Encontré esta opción 👇" : `Encontré ${matches.length} opciones 👇`,
      quickReplies: ["Precios al mayoreo", "Hacer pedido"],
      products: matches,
    };
  }

  if (has(/\b(precios?|cuanto|cuesta|costo|valor)\b/)) {
    const featured = products.filter((p) => p.featured);
    const list = (featured.length ? featured : products).slice(0, 5);
    return {
      text:
        "🍬 Precios al detal:\n\n" +
        list.map((p) => `• ${p.name}: ${formatMXN(p.retailPrice)} /${p.unit}`).join("\n") +
        "\n\nPregúntame por un producto para ver sus escalas de mayoreo.",
      quickReplies: MENU,
    };
  }

  if (has(/\b(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|hi|hello)\b/)) {
    return {
      text: `¡Hola! 👋 Bienvenido a ${BUSINESS.name}. Puedo mostrarte el catálogo, precios al detal y al mayoreo, o ayudarte con tu pedido.`,
      quickReplies: MENU,
    };
  }

  if (has(/\b(pedido|comprar|cotizar|cotizacion|orden)\b/)) {
    return {
      text: "Con gusto 🛒 Toca «Agregar al carrito» en los productos que te gusten y después pide tu cotización por WhatsApp.",
      quickReplies: ["Ver catálogo", "Precios al mayoreo"],
    };
  }

  return { text: "No entendí del todo 🙈 Puedo ayudarte con esto:", quickReplies: MENU };
}