/**
 * useHomeCatalog — fetches products & categories for the home page.
 *
 * State layers:
 *  - URL search params  → category filter (client, shareable)
 *  - TanStack Query     → categories list (server, 5-min stale)
 *  - TanStack Query     → products list, filtered (server)
 */

import { useSearchParams } from 'react-router';
import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { productService, categoryService } from '@/services';
import { queryKeys } from '@/lib/queryKeys';
import type { Category, Product } from '@/types';

interface UseHomeCatalogReturn {
  categoryFilter: string;
  setCategory:    (category: string) => void;
  categories:     Category[];
  products:       Product[];
  categoryChipsLoading: boolean;
  loadingCategories:    boolean;
  loadingList:          boolean;
  error:                Error | null;
}

export function useHomeCatalog(): UseHomeCatalogReturn {
  const [searchParams, setSearchParams] = useSearchParams();

  // ── Client state: active category filter from URL ─────────────────────────
  const categoryFilter = searchParams.get('category')?.trim() ?? '';

  const setCategory = (category: string): void => {
    const next = new URLSearchParams(searchParams);
    if (!category) next.delete('category');
    else next.set('category', category);
    setSearchParams(next, { replace: true });
  };

  // ── Server state: categories (public) ─────────────────────────────────────
  const { data: categoriesData, isLoading: loadingCategories } = useQuery({
    queryKey: queryKeys.categories.list(),
    queryFn:  () => categoryService.getAll(),
    staleTime: 5 * 60 * 1000,
  });

  // ── Server state: products (filtered) ────────────────────────────────────
  const {
    data: productsData,
    isLoading: loadingList,
    error,
  } = useQuery({
    queryKey: queryKeys.products.list({ category: categoryFilter }),
    queryFn:  () => productService.getAll({ category: categoryFilter }),
  });

  // ── Derived ───────────────────────────────────────────────────────────────
  const categories = categoriesData?.categories ?? [];
  const products   = productsData?.products   ?? [];
  const categoryChipsLoading = loadingCategories && categories.length === 0;

  return {
    categoryFilter,
    setCategory,
    categories,
    products,
    categoryChipsLoading,
    loadingCategories,
    loadingList,
    error: error as Error | null,
  };
}
