"use client";

import { useCart } from "./cart/CartProvider";

const LINKS = [
  { label: "Inicio", href: "#inicio" },
  { label: "Dulces", href: "#catalogo" },
  { label: "Ofertas", href: "#ofertas" },
  { label: "Nosotros", href: "#nosotros" },
  { label: "Contacto", href: "#contacto" },
];

export default function Header() {
  const { count, setChatOpen } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-pink-100 bg-brand-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
        <a href="#inicio" className="flex items-center gap-2 text-xl font-extrabold text-brand-pink">
          <span className="text-2xl">🍭</span> Dulce Momento
        </a>

        <nav className="hidden gap-7 font-medium text-stone-700 md:flex">
          {LINKS.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              className={`hover:text-brand-pink ${
                i === 0 ? "border-b-2 border-brand-pink text-brand-pink" : ""
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <button
          onClick={() => setChatOpen(true)}
          aria-label="Abrir carrito"
          className="relative text-2xl"
        >
          🛒
          {count > 0 && (
            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-pink text-xs font-bold text-white">
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}