import { prisma } from "./prisma";
import type { CatalogCategory } from "./types";

export async function getCatalog(): Promise<CatalogCategory[]> {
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

  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    emoji: c.emoji,
    tagline: c.tagline,
    products: c.products.map((p) => ({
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
    })),
  }));
}