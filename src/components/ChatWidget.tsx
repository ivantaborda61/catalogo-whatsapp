"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "./cart/CartProvider";
import { formatMXN, priceCart } from "@/lib/pricing";
import type { ChatProduct } from "@/lib/types";


type Msg = {
  id: number;
  from: "bot" | "user";
  text: string;
  quickReplies?: string[];
  products?: ChatProduct[];
  link?: string;
};

const MENU = ["Ver catálogo", "Precios al mayoreo", "Envío", "Hacer pedido"];

const WELCOME: Msg = {
  id: 0,
  from: "bot",
  text: "¡Hola! 👋 Soy el asistente de Dulce Momento. ¿Qué dulces buscas hoy?",
  quickReplies: MENU,
};

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function ChatWidget() {
  const { chatOpen, setChatOpen, lines, add, products, count } = useCart();
  const [msgs, setMsgs] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);

  // Desplaza solo el panel del chat, no toda la página
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing, chatOpen]);

  const push = (m: Omit<Msg, "id">) =>
    setMsgs((prev) => [...prev, { ...m, id: nextId.current++ }]);

  function cartSummary() {
    if (!lines.length) {
      push({
        from: "bot",
        text: "Tu carrito está vacío 🛒. ¿Te muestro algunos dulces?",
        quickReplies: ["Ver catálogo", "Precios al mayoreo"],
      });
      return;
    }
    const priced = priceCart(lines, products);
    const detail = priced.lines
      .map(
        (l) =>
          `• ${l.name} x${l.quantity}: ${formatMXN(l.subtotal)}${l.tier === "WHOLESALE" ? " (mayoreo)" : ""}`,
      )
      .join("\n");
    push({
      from: "bot",
      text: `🛒 Tu carrito:\n${detail}\n\nTotal estimado: ${formatMXN(priced.total)}`,
      quickReplies: ["Cotizar por WhatsApp", "Seguir comprando"],
    });
  }

  async function quote() {
    if (!lines.length) return cartSummary();
    setTyping(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: lines }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo generar la cotización");
      push({
        from: "bot",
        text: `Listo ✅ Guardé tu cotización ${data.code} por ${formatMXN(data.total)}. Confírmala por WhatsApp:`,
        link: data.waUrl,
        quickReplies: ["Seguir comprando"],
      });
    } catch (e) {
      push({
        from: "bot",
        text: e instanceof Error ? e.message : "Ocurrió un error, intenta de nuevo.",
      });
    } finally {
      setTyping(false);
    }
  }

  async function send(raw: string) {
    const text = raw.trim();
    if (!text) return;
    setInput("");
    push({ from: "user", text });

    // Respuestas del carrito se resuelven en el cliente, con el estado actual
    if (/\b(carrito|pedido|cotizar|cotizacion|total)\b/.test(norm(text))) {
      cartSummary();
      return;
    }

    setTyping(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      push({ from: "bot", text: data.text, quickReplies: data.quickReplies, products: data.products });
    } catch {
      push({ from: "bot", text: "Tuvimos un problema de conexión 🙏 Intenta de nuevo." });
    } finally {
      setTyping(false);
    }
  }

  function handleQuick(label: string) {
    if (label === "Cotizar por WhatsApp") return quote();
    if (label === "Seguir comprando") return send("Ver catálogo");
    return send(label);
  }

  function addFromChat(p: ChatProduct) {
    add(p.id);
    push({
      from: "bot",
      text: `Agregué ${p.name} al carrito 🛒`,
      quickReplies: ["Cotizar por WhatsApp", "Seguir comprando"],
    });
  }

  if (!chatOpen) {
    return (
      <button
        onClick={() => setChatOpen(true)}
        aria-label="Abrir chat"
        className="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand-green text-2xl text-white shadow-lg"
      >
        💬
      </button>
    );
  }

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 flex h-[70vh] max-h-[600px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl md:inset-x-auto md:right-4 md:h-[560px] md:w-[370px]">
      <header className="flex items-center gap-3 bg-brand-green px-4 py-3 text-white">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl">🍭</span>
        <div className="flex-1">
          <p className="font-semibold leading-tight">Dulce Momento | Soporte</p>
          <p className="text-xs text-green-100">En línea • Bot{count > 0 && ` • 🛒 ${count}`}</p>
        </div>
        <button onClick={() => setChatOpen(false)} aria-label="Cerrar chat" className="text-xl">
          ✕
        </button>
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-[#EFEAE2] p-3">
        {msgs.map((m) => (
          <div key={m.id} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[88%] whitespace-pre-line rounded-lg px-3 py-2 text-sm shadow-sm ${
                m.from === "user" ? "bg-[#D9FDD3]" : "bg-white"
              }`}
            >
              {m.text}

              {m.link && (
                <a
                  href={m.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 block rounded-full bg-brand-green px-4 py-2 text-center font-semibold text-white"
                >
                  Abrir WhatsApp
                </a>
              )}

              {m.products && (
                <div className="mt-2 space-y-2">
                  {m.products.map((p) => (
                    <div key={p.id} className="rounded-xl border border-stone-200 p-2">
                      <p className="font-semibold">
                        {p.emoji} {p.name}
                      </p>
                      <p className="font-bold text-brand-pink">
                        {formatMXN(p.retailPrice)}
                        <span className="ml-1 text-xs font-normal text-stone-500">/ {p.unit}</span>
                      </p>
                      {p.tiers.length > 0 && (
                        <p className="text-xs text-stone-600">
                          Mayoreo: {p.tiers.map((t) => `${t.minQty}+ u. ${formatMXN(t.unitPrice)}`).join(" · ")}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          onClick={() => addFromChat(p)}
                          className="rounded-full border border-brand-green px-3 py-1 text-xs font-semibold text-brand-green"
                        >
                          🛒 Agregar al carrito
                        </button>
                        <button
                          onClick={() => send(p.category)}
                          className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700"
                        >
                          Ver más opciones
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {m.quickReplies && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {m.quickReplies.map((q) => (
                    <button
                      key={q}
                      onClick={() => handleQuick(q)}
                      className="rounded-full border border-brand-green/50 bg-white px-3 py-1 text-xs font-semibold text-brand-green hover:bg-green-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {typing && <p className="text-xs italic text-stone-500">Escribiendo…</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 bg-[#F0F2F5] p-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe un mensaje..."
          className="flex-1 rounded-full bg-white px-4 py-2 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          aria-label="Enviar"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-green text-white disabled:opacity-40"
        >
          ➤
        </button>
      </form>
    </div>
  );
}