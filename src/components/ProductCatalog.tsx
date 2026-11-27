"use client";

import { useState } from "react";
import { useCart } from "./cart/CartProvider";
import { formatMXN } from "@/lib/pricing";
import type { CatalogCategory, CatalogProduct } from "@/lib/types";

function ProductCard({ p }: { p: CatalogProduct }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    add(p.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  const lastTier = p.tiers[p.tiers.length - 1];

  return (
    <article className="relative flex flex-col rounded-2xl bg-white p-3 shadow-sm">
      {p.badge && (
        <span
          className={`absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-xs font-semibold ${
            p.badge === "Nuevo" ? "bg-brand-mint text-emerald-800" : "bg-brand-pink text-white"
          }`}
        >
          {p.badge}
        </span>
      )}

      <div className="flex h-36 items-center justify-center rounded-xl bg-brand-cream text-6xl">
        {p.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.imageUrl} alt={p.name} className="h-full w-full rounded-xl object-cover" />
        ) : (
          p.emoji ?? "🍬"
        )}
      </div>

      <h3 className="mt-3 font-bold text-stone-800">{p.name}</h3>
      <p className="text-xl font-extrabold text-brand-pink">
        {formatMXN(p.retailPrice)}
        <span className="ml-1 text-xs font-normal text-stone-500">/ {p.unit}</span>
      </p>
      {lastTier && (
        <p className="text-xs text-stone-600">
          Mayoreo desde {p.tiers[0].minQty} u.: <b>{formatMXN(lastTier.unitPrice)} c/u</b>
        </p>
      )}

      {p.tiers.length > 0 && (
        <details className="mt-2 text-xs text-stone-600">
          <summary className="cursor-pointer font-semibold text-brand-brown">Escalas mayoristas</summary>
          <ul className="mt-1 space-y-0.5">
            {p.tiers.map((t) => (
              <li key={t.minQty} className="flex justify-between">
                <span>Desde {t.minQty} u.</span>
                <b>{formatMXN(t.unitPrice)} c/u</b>
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="mt-auto flex items-center justify-between pt-3 text-xs text-stone-500">
        {p.rating !== null ? <span>⭐ {p.rating} ({p.reviews})</span> : <span />}
        <button
          onClick={handleAdd}
          aria-label={`Agregar ${p.name}`}
          className={`flex h-9 w-9 items-center justify-center rounded-full border text-lg transition ${
            added ? "border-brand-green bg-brand-green text-white" : "border-stone-400 text-stone-700"
          }`}
        >
          {added ? "✓" : "+"}
        </button>
      </div>
    </article>
  );
}

export default function ProductCatalog({ categories }: { categories: CatalogCategory[] }) {
  const featured = categories.flatMap((c) => c.products).filter((p) => p.featured);

  return (
    <>
      <section id="ofertas" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8 md:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-stone-800 md:text-3xl">Lo más vendido</h2>
          <p className="text-stone-600">Los favoritos de nuestros clientes</p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>

      <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8 md:px-6">
        <h2 className="text-2xl font-extrabold text-stone-800">Catálogo completo</h2>
        <p className="text-sm text-stone-600">Precio al detal y escalas de precio al mayoreo por volumen.</p>

        {categories.map((c) => (
          <div key={c.slug} id={`cat-${c.slug}`} className="mt-8 scroll-mt-20">
            <h3 className="mb-3 text-lg font-bold text-brand-brown">
              {c.emoji} {c.name}
              {c.tagline && <span className="ml-2 text-sm font-normal text-stone-500">· {c.tagline}</span>}
            </h3>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {c.products.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}