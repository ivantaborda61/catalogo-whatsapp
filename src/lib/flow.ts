import { BUSINESS } from "./business";
import { answerChat } from "./chatbot";
import { getCatalog } from "./catalog";
import { createQuote } from "./quotes";
import { formatMXN, priceCart } from "./pricing";
import { getSession, type Session } from "./session";
import type { CatalogCategory, ChatProduct, ChatReply } from "./types";
import type { Button, Out, Row } from "./whatsapp-api";

export type Inbound = { phone: string; name?: string; text?: string; id?: string };

type Ctx = {
  catalog: CatalogCategory[];
  products: ChatProduct[];
  s: Session;
  input: Inbound;
};

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const MENU_BUTTONS: Button[] = [
  { id: "catalog", title: "Ver catálogo" },
  { id: "wholesale", title: "Mayoreo" },
  { id: "cart", title: "Mi carrito" },
];

export async function handleMessage(input: Inbound): Promise<Out[]> {
  const s = getSession(input.phone);
  const catalog = await getCatalog();
  const products: ChatProduct[] = catalog.flatMap((c) =>
    c.products.map((p) => ({ ...p, category: c.name })),
  );
  const ctx: Ctx = { catalog, products, s, input };

  // Botón o elemento de lista
  if (input.id) {
    s.awaiting = undefined;
    return onAction(input.id, ctx);
  }

  const text = (input.text ?? "").trim();

  // El bot está esperando una cantidad
  if (s.awaiting && /^\d{1,4}$/.test(text)) {
    const { productId } = s.awaiting;
    s.awaiting = undefined;
    const qty = Math.max(1, Number(text));
    s.cart[productId] = (s.cart[productId] ?? 0) + qty;
    const p = products.find((x) => x.id === productId);
    return [
      {
        kind: "buttons",
        body: `✅ Agregué ${qty} × ${p?.name ?? "producto"} al carrito.`,
        buttons: [
          { id: "cart", title: "Ver carrito" },
          { id: "catalog", title: "Seguir comprando" },
          { id: "quote", title: "Cotizar" },
        ],
      },
    ];
  }

  s.awaiting = undefined;
  return onText(text, ctx);
}

async function onText(text: string, ctx: Ctx): Promise<Out[]> {
  const t = norm(text);

  if (!t || /^(hola|buenas|hi|hello|menu|inicio)\b/.test(t)) return mainMenu(ctx.input.name);
  if (/\b(carrito|pedido)\b/.test(t)) return cartView(ctx);
  if (/\b(cotizar|cotizacion|confirmar)\b/.test(t)) return quote(ctx);
  if (/\b(catalogo|productos|dulces|categorias|ver todo)\b/.test(t)) {
    return catalogMenu(ctx.catalog);
  }

  // Envío, horarios, ubicación, eventos, precios por palabra clave
  return fromChatbot(answerChat(text, ctx.products));
}

async function onAction(id: string, ctx: Ctx): Promise<Out[]> {
  const { catalog, products, s } = ctx;

  if (id === "menu") return mainMenu(ctx.input.name);
  if (id === "catalog") return catalogMenu(catalog);
  if (id === "cart") return cartView(ctx);
  if (id === "quote") return quote(ctx);
  if (id === "wholesale") return fromChatbot(answerChat("precios al mayoreo", products));
  if (id === "clear") {
    s.cart = {};
    return [{ kind: "buttons", body: "Carrito vaciado 🗑️", buttons: MENU_BUTTONS }];
  }
  if (id.startsWith("kw:")) return onText(id.slice(3), ctx);

  if (id.startsWith("cat:")) {
    const cat = catalog.find((c) => c.id === Number(id.slice(4)));
    return cat ? categoryList(cat) : mainMenu();
  }

  if (id.startsWith("prod:")) {
    const p = products.find((x) => x.id === Number(id.slice(5)));
    return p ? productDetail(p) : mainMenu();
  }

  if (id.startsWith("add:")) {
    const p = products.find((x) => x.id === Number(id.slice(4)));
    if (!p) return mainMenu();
    s.awaiting = { productId: p.id };
    return [
      {
        kind: "text",
        body: `¿Cuántas unidades de *${p.name}* quieres? Escribe solo el número (por ejemplo: 12).`,
      },
    ];
  }

  return mainMenu();
}

function mainMenu(name?: string): Out[] {
  return [
    {
      kind: "buttons",
      body: `¡Hola${name ? ` ${name}` : ""}! 👋 Bienvenido a *${BUSINESS.name}* 🍭\n¿Qué te gustaría hacer?`,
      buttons: MENU_BUTTONS,
    },
  ];
}

function catalogMenu(catalog: CatalogCategory[]): Out[] {
  return [
    {
      kind: "list",
      body: "Elige una categoría 👇",
      buttonText: "Categorías",
      rows: catalog.map((c) => ({
        id: `cat:${c.id}`,
        title: `${c.emoji ?? ""} ${c.name}`.trim(),
        description: c.tagline ?? `${c.products.length} productos`,
      })),
    },
  ];
}

function categoryList(cat: CatalogCategory): Out[] {
  return [
    {
      kind: "list",
      body: `${cat.emoji ?? ""} *${cat.name}*\nElige un producto para ver precios y escalas 👇`,
      buttonText: "Ver productos",
      rows: [
        ...cat.products.map((p) => ({
          id: `prod:${p.id}`,
          title: p.name,
          description: `${formatMXN(p.retailPrice)} / ${p.unit}`,
        })),
        { id: "catalog", title: "⬅ Volver al catálogo" },
      ],
    },
  ];
}

function productDetail(p: ChatProduct): Out[] {
  const tiers = p.tiers.length
    ? `\n\n*Precios al mayoreo:*\n${p.tiers
        .map((t) => `• desde ${t.minQty} u. → ${formatMXN(t.unitPrice)} c/u`)
        .join("\n")}`
    : "";

  return [
    {
      kind: "buttons",
      body:
        `${p.emoji ?? ""} *${p.name}*\n${p.description ?? ""}\n\n` +
        `Precio al detal: *${formatMXN(p.retailPrice)}* / ${p.unit}${tiers}`,
      buttons: [
        { id: `add:${p.id}`, title: "Agregar" },
        { id: "cart", title: "Ver carrito" },
        { id: "catalog", title: "Seguir viendo" },
      ],
    },
  ];
}

function cartLines(ctx: Ctx) {
  return Object.entries(ctx.s.cart)
    .map(([id, quantity]) => ({ productId: Number(id), quantity }))
    .filter((l) => ctx.products.some((p) => p.id === l.productId));
}

function cartView(ctx: Ctx): Out[] {
  const lines = cartLines(ctx);
  if (!lines.length) {
    return [
      {
        kind: "buttons",
        body: "Tu carrito está vacío 🛒\n¿Qué te gustaría ver?",
        buttons: [
          { id: "catalog", title: "Ver catálogo" },
          { id: "wholesale", title: "Mayoreo" },
        ],
      },
    ];
  }

  const priced = priceCart(lines, ctx.products);
  const detail = priced.lines
    .map(
      (l) =>
        `• ${l.name} x${l.quantity}: ${formatMXN(l.subtotal)}${
          l.tier === "WHOLESALE" ? " (mayoreo)" : ""
        }`,
    )
    .join("\n");

  return [
    {
      kind: "buttons",
      body: `🛒 *Tu carrito*\n${detail}\n\n*Total estimado: ${formatMXN(priced.total)}*`,
      buttons: [
        { id: "quote", title: "Cotizar" },
        { id: "catalog", title: "Seguir comprando" },
        { id: "clear", title: "Vaciar" },
      ],
    },
  ];
}

async function quote(ctx: Ctx): Promise<Out[]> {
  const lines = cartLines(ctx);
  if (!lines.length) return cartView(ctx);

  const q = await createQuote(lines, {
    phone: ctx.input.phone,
    customerName: ctx.input.name,
  });
  ctx.s.cart = {};

  return [
    {
      kind: "buttons",
      body:
        `✅ Listo, guardé tu cotización *${q.code}* por *${formatMXN(q.total)}*.\n\n` +
        "Un asesor te confirmará disponibilidad, entrega y forma de pago. ¿Quieres agregar algo más?",
      buttons: [
        { id: "catalog", title: "Seguir comprando" },
        { id: "menu", title: "Menú" },
      ],
    },
  ];
}

// Convierte las respuestas del bot de palabras clave (chatbot.ts) en mensajes interactivos
function fromChatbot(reply: ChatReply): Out[] {
  const body = reply.text.slice(0, 1024);

  const quick: Row[] = reply.quickReplies.map((label) => ({
    id: `kw:${label}`,
    title: label,
  }));
  const products: Row[] = (reply.products ?? []).map((p) => ({
    id: `prod:${p.id}`,
    title: p.name,
    description: `${formatMXN(p.retailPrice)} / ${p.unit}`,
  }));

  if (!quick.length && !products.length) return [{ kind: "text", body }];

  if (products.length) {
    return [
      {
        kind: "list",
        body,
        buttonText: "Ver opciones",
        rows: [...products, ...quick].slice(0, 10),
      },
    ];
  }

  if (quick.length <= 3) {
    return [
      {
        kind: "buttons",
        body,
        buttons: quick.map((q) => ({ id: q.id, title: q.title })),
      },
    ];
  }

  return [{ kind: "list", body, buttonText: "Ver opciones", rows: quick }];
}