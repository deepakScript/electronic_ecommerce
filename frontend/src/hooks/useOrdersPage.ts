/**
 * useOrdersPage — fetches the order list for the orders page.
 *
 * State layer: TanStack Query (server state)
 */

import { useAuth } from '@clerk/react';
import { useQuery } from '@tanstack/react-query';
import { orderService, userService } from '@/services';
import { queryKeys } from '@/lib/queryKeys';
import type { Order, UserRole } from '@/types';

interface UseOrdersPageReturn {
  isLoading: boolean;
  error:     Error | null;
  orders:    Order[];
  isStaff:   boolean;
  role:      UserRole | undefined;
}

function useOrdersPage(): UseOrdersPageReturn {
  const { getToken, isSignedIn } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.orders.lists(),
    queryFn:  () => orderService.getAll({ getToken }),
    enabled:  isSignedIn,
  });

  const { data: meData } = useQuery({
    queryKey: queryKeys.users.me(),
    queryFn:  () => userService.getMe({ getToken }),
    enabled:  isSignedIn,
  });

  const orders  = data?.orders ?? [];
  const role    = meData?.user?.role;
  const isStaff = role === 'support' || role === 'admin';

  return {
    isLoading,
    error: error as Error | null,
    orders,
    isStaff,
    role,
  };
}

export default useOrdersPage;
