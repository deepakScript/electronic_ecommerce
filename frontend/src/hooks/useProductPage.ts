/**
 * useProductPage — fetches a single product for the detail page.
 *
 * State layer: TanStack Query (server state)
 */

import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { productService } from '@/services';
import { queryKeys } from '@/lib/queryKeys';
import type { Product } from '@/types';

interface UseProductPageReturn {
  slug:      string | undefined;
  product:   Product | null;
  isLoading: boolean;
  error:     Error | null;
}

export function useProductPage(): UseProductPageReturn {
  const { slug } = useParams<{ slug: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.products.detail(slug ?? ''),
    queryFn:  () => productService.getById(slug!),
    enabled:  Boolean(slug),
  });

  return {
    slug,
    product:   data?.product ?? null,
    isLoading,
    error: error as Error | null,
  };
}
