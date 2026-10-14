/**
 * useCartPage — manages cart page state.
 *
 * State layers:
 *  1. Zustand (client)  — local line items for optimistic UI
 *  2. TanStack Query    — product enrichment (names, prices, images)
 *  3. TanStack Mutation — server cart sync when authenticated
 */

import { useState } from 'react';
import { useAuth } from '@clerk/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCart } from '@/store/cart';
import { productService, cartService } from '@/services';
import { queryKeys } from '@/lib/queryKeys';
import type { Product, LocalCartItem } from '@/types';

interface CartLine {
  line:    LocalCartItem;
  product: Product | null;
}

interface UseCartPageReturn {
  items:               LocalCartItem[];
  lines:               CartLine[];
  subtotal:            number;
  productsLoading:     boolean;
  productsError:       boolean;
  checkoutLoading:     boolean;
  isSignedIn:          boolean | undefined;
  setQty:              (productId: number, quantity: number) => void;
  removeItem:          (productId: number) => void;
  clearLocal:          () => void;
  checkout:            () => Promise<void>;
  addToServerCart:     ReturnType<typeof useMutation>;
  removeFromServerCart:ReturnType<typeof useMutation>;
}

export default function useCartPage(): UseCartPageReturn {
  const { getToken, isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // ── Zustand client-state ──────────────────────────────────────────────────
  const items      = useCart((s) => s.items);
  const setQty     = useCart((s) => s.setQty);
  const removeItem = useCart((s) => s.removeItem);
  const clearLocal = useCart((s) => s.clear);

  // ── Product enrichment ────────────────────────────────────────────────────
  const {
    data: productsData,
    isLoading: productsLoading,
    isError:   productsError,
  } = useQuery({
    queryKey: queryKeys.products.list({}),
    queryFn:  () => productService.getAll(),
    enabled:  items.length > 0,
  });

  const products = productsData?.products ?? [];
  const byId     = new Map<number, Product>(products.map((p) => [p.id, p]));

  const lines: CartLine[] = items.map((line) => ({
    line,
    product: byId.get(line.productId) ?? null,
  }));

  const subtotal = lines.reduce((sum, { line, product: p }) => {
    if (!p) return sum;
    return sum + (p.priceCents ?? 0) * line.quantity;
  }, 0);

  // ── Server cart sync ──────────────────────────────────────────────────────
  const addToServerCart = useMutation({
    mutationFn: ({ productId, quantity }: { productId: number; quantity: number }) =>
      cartService.addItem({ productId, quantity }, { getToken }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.mine() }),
  });

  const removeFromServerCart = useMutation({
    mutationFn: (itemId: number) =>
      cartService.removeItem(itemId, { getToken }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.mine() }),
  });

  // ── Checkout (extend with paymentService when ready) ─────────────────────
  async function checkout(): Promise<void> {
    setCheckoutLoading(true);
    try {
      // TODO: replace with paymentService.checkout(body, { getToken })
      const body = {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      };
      console.log('Checkout payload:', body);
    } finally {
      setCheckoutLoading(false);
    }
  }

  return {
    items,
    lines,
    subtotal,
    productsLoading,
    productsError,
    checkoutLoading,
    isSignedIn,
    setQty,
    removeItem,
    clearLocal,
    checkout,
    addToServerCart,
    removeFromServerCart,
  };
}
