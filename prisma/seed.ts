import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type SeedProduct = {
  name: string;
  description: string;
  unit: string;
  retailPrice: number;
  emoji: string;
  badge?: string;
  rating?: number;
  reviews?: number;
  featured?: boolean;
  tiers: [number, number][];
};

type SeedCategory = {
  name: string;
  slug: string;
  emoji: string;
  tagline: string;
  order: number;
  products: SeedProduct[];
};

const CATALOG: SeedCategory[] = [
  {
    name: "Gomitas", slug: "gomitas", emoji: "🐻", tagline: "Ositos, gusanos y más", order: 1,
    products: [
      { name: "Gomitas Arcoíris 200 g", description: "Bolsa con sabores surtidos.", unit: "bolsa 200 g", retailPrice: 45, emoji: "🌈", badge: "Más vendido", rating: 4.9, reviews: 128, featured: true, tiers: [[12, 40], [24, 36], [50, 31]] },
      { name: "Gomitas sin azúcar 200 g", description: "Endulzadas con stevia, sin azúcar agregada.", unit: "bolsa 200 g", retailPrice: 50, emoji: "🍬", rating: 4.6, reviews: 54, tiers: [[12, 45], [30, 40]] },
      { name: "Ositos de gomita 150 g", description: "Ositos suaves con sabor a frutas.", unit: "bolsa 150 g", retailPrice: 38, emoji: "🧸", tiers: [[20, 33]] },
      { name: "Gusanitos ácidos 120 g", description: "Ideales para piñatas y dulcerías.", unit: "bolsa 120 g", retailPrice: 35, emoji: "🐛", badge: "Nuevo", tiers: [[30, 29]] },
    ],
  },
  {
    name: "Chocolates", slug: "chocolates", emoji: "🍫", tagline: "Bombones y trufas artesanales", order: 2,
    products: [
      { name: "Chocolates Trufados 120 g", description: "Caja de trufas con relleno surtido.", unit: "caja 120 g", retailPrice: 80, emoji: "🟫", badge: "Nuevo", rating: 4.8, reviews: 95, featured: true, tiers: [[10, 72], [25, 65]] },
      { name: "Bombones surtidos (12 pzas)", description: "Caja con 12 bombones envueltos.", unit: "caja 12 pzas", retailPrice: 120, emoji: "🍫", rating: 4.7, reviews: 61, tiers: [[5, 105], [10, 95]] },
      { name: "Chocolate con almendras 100 g", description: "Barra de chocolate con almendra.", unit: "barra 100 g", retailPrice: 55, emoji: "🌰", tiers: [[12, 48]] },
    ],
  },
  {
    name: "Paletas", slug: "paletas", emoji: "🍭", tagline: "Paletas de caramelo y frutas", order: 3,
    products: [
      { name: "Paleta de caramelo 25 g", description: "Paleta artesanal de caramelo.", unit: "pieza", retailPrice: 15, emoji: "🍭", featured: true, rating: 4.8, reviews: 210, tiers: [[40, 12], [100, 10]] },
      { name: "Paleta de fresa artesanal", description: "Hecha con fruta natural.", unit: "pieza", retailPrice: 22, emoji: "🍓", tiers: [[30, 18]] },
      { name: "Paleta de chamoy", description: "Con chile y tamarindo.", unit: "pieza", retailPrice: 25, emoji: "🌶️", badge: "Nuevo", tiers: [[24, 20]] },
    ],
  },
  {
    name: "Caramelos", slug: "caramelos", emoji: "🍬", tagline: "Caramelos de miel y mentas", order: 4,
    products: [
      { name: "Caramelos de miel 250 g", description: "Caramelos suaves de miel.", unit: "bolsa 250 g", retailPrice: 40, emoji: "🍯", featured: true, rating: 4.7, reviews: 88, tiers: [[10, 34], [20, 30]] },
      { name: "Caramelos de menta 200 g", description: "Refrescantes, sabor menta.", unit: "bolsa 200 g", retailPrice: 32, emoji: "🌿", tiers: [[15, 27]] },
      { name: "Caramelos de mango con chile 180 g", description: "Picositos y con sabor a mango.", unit: "bolsa 180 g", retailPrice: 48, emoji: "🥭", tiers: [[12, 41]] },
    ],
  },
];

async function main() {
  if ((await prisma.product.count()) > 0) {
    console.log("La base ya tiene datos. Para recargar el catálogo usa: npx prisma migrate reset");
    return;
  }

  for (const { products, ...category } of CATALOG) {
    await prisma.category.create({
      data: {
        ...category,
        products: {
          create: products.map((p) => ({
            name: p.name,
            description: p.description,
            unit: p.unit,
            retailPrice: p.retailPrice,
            emoji: p.emoji,
            badge: p.badge ?? null,
            rating: p.rating ?? null,
            reviews: p.reviews ?? 0,
            featured: p.featured ?? false,
            tiers: {
              create: p.tiers.map(([minQty, unitPrice]) => ({ minQty, unitPrice })),
            },
          })),
        },
      },
    });
  }

  console.log("Catálogo ficticio cargado ✔");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());