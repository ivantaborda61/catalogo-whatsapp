import { prisma } from "@/lib/prisma";
import { BUSINESS } from "@/lib/business";
import { CartProvider } from "@/components/cart/CartProvider";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Categories from "@/components/Categories";
import ProductCatalog from "@/components/ProductCatalog";
import Newsletter from "@/components/Newsletter";
import FAQ from "@/components/FAQ";
import ChatWidget from "@/components/ChatWidget";
import type { CatalogCategory, CatalogProduct } from "@/lib/types";

export const revalidate = 300;

export default async function Home() {
  const rows = await prisma.category.findMany({
    orderBy: { order: "asc" },
    include: {
      products: {
        where: { active: true },
        orderBy: { name: "asc" },
        include: { tiers: { orderBy: { minQty: "asc" } } },
      },
    },
  });

  // Decimal de Prisma → number (los componentes cliente no aceptan Decimal)
  const categories: CatalogCategory[] = rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    emoji: c.emoji,
    tagline: c.tagline,
    products: c.products.map(
      (p): CatalogProduct => ({
        id: p.id,
        name: p.name,
        description: p.description,
        unit: p.unit,
        emoji: p.emoji,
        imageUrl: p.imageUrl,
        badge: p.badge,
        rating: p.rating ? Number(p.rating) : null,
        reviews: p.reviews,
        featured: p.featured,
        retailPrice: Number(p.retailPrice),
        tiers: p.tiers.map((t) => ({ minQty: t.minQty, unitPrice: Number(t.unitPrice) })),
      }),
    ),
  }));

  const allProducts = categories.flatMap((c) => c.products);

  return (
    <CartProvider products={allProducts}>
      <Header />
      <main className="pb-24">
        <Hero />
        <Categories categories={categories} />
        <ProductCatalog categories={categories} />
        <FAQ />
        <Newsletter />
      </main>
      <footer
        id="contacto"
        className="scroll-mt-20 bg-brand-brown px-4 py-5 text-center text-sm text-brand-cream md:flex md:justify-between md:px-10"
      >
        <p>
          © {new Date().getFullYear()} {BUSINESS.name}. Todos los derechos reservados.
        </p>
        <p className="mt-2 md:mt-0">Aviso de privacidad | Términos | Ayuda</p>
      </footer>
      <ChatWidget />
    </CartProvider>
  );
}