"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CatalogProduct } from "@/lib/types";


type Line = { productId: number; quantity: number };

type CartCtx = {
  products: CatalogProduct[];
  lines: Line[];
  count: number;
  add: (productId: number, qty?: number) => void;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
};

const CartContext = createContext<CartCtx | null>(null);

export function CartProvider({
  products,
  children,
}: {
  products: CatalogProduct[];
  children: ReactNode;
}) {
  const [lines, setLines] = useState<Line[]>([]);
  const [chatOpen, setChatOpen] = useState(false);

  const add = useCallback((productId: number, qty = 1) => {
    setLines((prev) =>
      prev.some((l) => l.productId === productId)
        ? prev.map((l) =>
            l.productId === productId ? { ...l, quantity: l.quantity + qty } : l,
          )
        : [...prev, { productId, quantity: qty }],
    );
  }, []);

  const count = useMemo(() => lines.reduce((s, l) => s + l.quantity, 0), [lines]);

  return (
    <CartContext.Provider value={{ products, lines, count, add, chatOpen, setChatOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}