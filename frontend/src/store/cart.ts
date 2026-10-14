/**
 * Cart store — Zustand with localStorage persistence.
 *
 * SRP: manages ONLY the local list of { productId, quantity } line items.
 * Server-sync mutations live in the hooks layer (useCartPage).
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LocalCartItem } from '@/types';

interface CartState {
  items: LocalCartItem[];
  /** Add a product or increment its quantity if already present. */
  addItem: (productId: number, qty?: number) => void;
  /** Remove a product entirely from the cart. */
  removeItem: (productId: number) => void;
  /** Set an exact quantity; removes the item when qty <= 0. */
  setQty: (productId: number, quantity: number) => void;
  /** Clear the entire cart. */
  clear: () => void;
  /** Derived: total number of units across all line items. */
  totalItems: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem(productId: number, qty = 1) {
        const items = [...get().items];
        const idx   = items.findIndex((item) => item.productId === productId);

        if (idx >= 0) {
          items[idx] = { ...items[idx], quantity: items[idx].quantity + qty };
        } else {
          items.push({ productId, quantity: qty });
        }
        set({ items });
      },

      removeItem(productId: number) {
        set({ items: get().items.filter((item) => item.productId !== productId) });
      },

      setQty(productId: number, quantity: number) {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.productId === productId ? { ...item, quantity } : item,
          ),
        });
      },

      clear() {
        set({ items: [] });
      },

      totalItems() {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name:    'ec-cart-v1',
      version: 1,
    },
  ),
);
