import type { CatalogCategory } from "@/lib/types";

export default function Categories({ categories }: { categories: CatalogCategory[] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <div className="text-center">
        <h2 className="text-2xl font-extrabold text-stone-800 md:text-3xl">Categorías populares</h2>
        <p className="text-stone-600">Explora nuestros dulces favoritos</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {categories.map((c) => (
          <a
            key={c.slug}
            href={`#cat-${c.slug}`}
            className="rounded-2xl bg-brand-cream p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex h-24 items-center justify-center text-6xl">{c.emoji ?? "🍬"}</div>
            <p className="mt-2 font-bold text-stone-800">{c.name}</p>
            <p className="text-sm font-semibold text-brand-pink">{c.products.length} productos</p>
          </a>
        ))}
      </div>
    </section>
  );
}