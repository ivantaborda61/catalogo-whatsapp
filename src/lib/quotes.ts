import { randomBytes } from "crypto";
import { prisma } from "./prisma";
import { priceCart, type CartItem } from "./pricing";
import { buildQuoteMessage } from "./whatsapp";

export async function createQuote(
  items: CartItem[],
  opts: { phone: string; customerName?: string },
) {
  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) } },
    include: { tiers: true },
  });

  const priced = priceCart(
    items,
    products.map((p) => ({
      id: p.id,
      name: p.name,
      retailPrice: Number(p.retailPrice),
      tiers: p.tiers.map((t) => ({ minQty: t.minQty, unitPrice: Number(t.unitPrice) })),
    })),
  );

  const code = `LD-${randomBytes(3).toString("hex").toUpperCase()}`;
  const customerName = opts.customerName ?? null;

  const waMessage = buildQuoteMessage({
    code,
    customerName,
    lines: priced.lines,
    total: priced.total,
    mode: priced.mode,
  });

  await prisma.quote.create({
    data: {
      code,
      customerName,
      phone: opts.phone,
      total: priced.total,
      pricingMode: priced.mode,
      waMessage,
      items: {
        create: priced.lines.map((l) => ({
          productId: l.productId,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          subtotal: l.subtotal,
        })),
      },
    },
  });

  return { code, total: priced.total };
}