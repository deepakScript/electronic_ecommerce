/**
 * queryKeys — centralised TanStack Query key factory.
 *
 * Benefits:
 *  - Eliminates magic strings scattered across hooks
 *  - Makes cache invalidation explicit and type-safe
 *  - Follows OCP: add new domains without touching existing keys
 *
 * Pattern: { all, lists, list, detail } per domain.
 */

import type { ProductFilters } from '@/types';

export const queryKeys = {
  // ─── Products ─────────────────────────────────────────────────────────────
  products: {
    all:    ():                       readonly ['products']                        => ['products'],
    lists:  ():                       readonly ['products', 'list']                => ['products', 'list'],
    list:   (filters: ProductFilters = {}): readonly ['products', 'list', ProductFilters] => ['products', 'list', filters],
    detail: (idOrSlug: string | number): readonly ['products', 'detail', string | number] => ['products', 'detail', idOrSlug],
  },

  // ─── Categories ───────────────────────────────────────────────────────────
  categories: {
    all:  (): readonly ['categories']           => ['categories'],
    list: (): readonly ['categories', 'list']   => ['categories', 'list'],
  },

  // ─── Cart ─────────────────────────────────────────────────────────────────
  cart: {
    all:  (): readonly ['cart']         => ['cart'],
    mine: (): readonly ['cart', 'mine'] => ['cart', 'mine'],
  },

  // ─── Orders ───────────────────────────────────────────────────────────────
  orders: {
    all:    ():                       readonly ['orders']                       => ['orders'],
    lists:  ():                       readonly ['orders', 'list']               => ['orders', 'list'],
    detail: (id: string | number): readonly ['orders', 'detail', string | number] => ['orders', 'detail', id],
  },

  // ─── Users / Me ───────────────────────────────────────────────────────────
  users: {
    all:    ():                       readonly ['users']                       => ['users'],
    me:     ():                       readonly ['users', 'me']                 => ['users', 'me'],
    detail: (id: string | number): readonly ['users', 'detail', string | number] => ['users', 'detail', id],
  },
} as const;
