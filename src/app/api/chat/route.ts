import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { answerChat } from "@/lib/chatbot";
import type { ChatProduct } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.slice(0, 500) : "";
  if (!message.trim()) {
    return NextResponse.json({ error: "Mensaje vacío" }, { status: 400 });
  }

  const rows = await prisma.product.findMany({
    where: { active: true },
    include: { tiers: { orderBy: { minQty: "asc" } }, category: true },
  });

  const products: ChatProduct[] = rows.map((p) => ({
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
    category: p.category.name,
  }));

  return NextResponse.json(answerChat(message, products));
}