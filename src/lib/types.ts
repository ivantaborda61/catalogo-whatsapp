export type Tier = { minQty: number; unitPrice: number };

export type CatalogProduct = {
  id: number;
  name: string;
  description: string | null;
  unit: string;
  emoji: string | null;
  imageUrl: string | null;
  badge: string | null;
  rating: number | null;
  reviews: number;
  featured: boolean;
  retailPrice: number;
  tiers: Tier[];
};

export type CatalogCategory = {
  id: number;
  name: string;
  slug: string;
  emoji: string | null;
  tagline: string | null;
  products: CatalogProduct[];
};

export type ChatProduct = CatalogProduct & { category: string };

export type ChatReply = {
  text: string;
  quickReplies: string[];
  products?: ChatProduct[];
};