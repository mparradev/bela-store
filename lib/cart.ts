"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/products";

type CartLine = { product: Product; quantity: number };
type CartState = {
  items: CartLine[];
  add: (product: Product) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(persist((set) => ({
  items: [],
  add: (product) => set((state) => ({ items: state.items.some((line) => line.product.id === product.id)
    ? state.items.map((line) => line.product.id === product.id ? { ...line, quantity: Math.min(product.stock || 1, line.quantity + 1) } : line)
    : [...state.items, { product, quantity: 1 }] })),
  remove: (id) => set((state) => ({ items: state.items.filter((line) => line.product.id !== id) })),
  setQuantity: (id, quantity) => set((state) => ({ items: state.items.map((line) => line.product.id === id ? { ...line, quantity: Math.max(1, Math.min(line.product.stock || 1, quantity)) } : line) })),
  clear: () => set({ items: [] }),
}), { name: "mimo-bazar-cart" }));
