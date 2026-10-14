/**
 * useOrderDetailPage — fetches a single order for the detail page.
 *
 * State layer: TanStack Query (server state)
 */

import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@clerk/react';
import { orderService } from '@/services';
import { queryKeys } from '@/lib/queryKeys';
import type { Order, OrderItem } from '@/types';

interface UseOrderDetailPageReturn {
  id:        string | undefined;
  order:     Order | null;
  items:     OrderItem[];
  paid:      boolean;
  isLoading: boolean;
  error:     Error | null;
}

export function useOrderDetailPage(): UseOrderDetailPageReturn {
  const { id } = useParams<{ id: string }>();
  const { getToken } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.orders.detail(id ?? ''),
    queryFn:  () => orderService.getById(id!, { getToken }),
    enabled:  Boolean(id),
  });

  const order = data?.order ?? null;
  const items = data?.items ?? order?.orderItems ?? [];
  const paid  = order?.status === 'paid';

  return {
    id,
    order,
    items,
    paid,
    isLoading,
    error: error as Error | null,
  };
}
