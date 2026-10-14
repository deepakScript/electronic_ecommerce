/**
 * useAdminProductsPage — manages admin product CRUD with optimistic UI.
 *
 * State layers:
 *  - TanStack Query    → product list & user profile (server state)
 *  - TanStack Mutation → create / update / delete (server mutations)
 *  - useState          → modal open / editing state (local UI state)
 */

import { useState } from 'react';
import { useAuth } from '@clerk/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productService, userService } from '@/services';
import { queryKeys } from '@/lib/queryKeys';
import type { Product, CreateProductPayload, User } from '@/types';

interface SaveMutationVariables {
  body: CreateProductPayload | Partial<CreateProductPayload>;
  id?:  number;
}

interface UseAdminProductsPageReturn {
  isSignedIn:    boolean | undefined;
  isAdmin:       boolean;
  meData:        { user: User } | undefined;
  modalOpen:     boolean;
  setModalOpen:  (open: boolean) => void;
  editing:       Product | null;
  setEditing:    (product: Product | null) => void;
  products:      Product[];
  isLoading:     boolean;
  saveMutation:  ReturnType<typeof useMutation<unknown, Error, SaveMutationVariables>>;
  deleteMutation:ReturnType<typeof useMutation<unknown, Error, number>>;
}

export function useAdminProductsPage(): UseAdminProductsPageReturn {
  const { getToken, isSignedIn } = useAuth();
  const queryClient = useQueryClient();

  // ── Local UI state ────────────────────────────────────────────────────────
  const [modalOpen, setModalOpen] = useState(false);
  const [editing,   setEditing]   = useState<Product | null>(null);

  // ── Current user (role check) ─────────────────────────────────────────────
  const { data: meData } = useQuery({
    queryKey: queryKeys.users.me(),
    queryFn:  () => userService.getMe({ getToken }),
    enabled:  isSignedIn,
  });

  const isAdmin = meData?.user?.role === 'admin';

  // ── Product list ──────────────────────────────────────────────────────────
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.products.list({ admin: true }),
    queryFn:  () => productService.getAll({}, { getToken }),
    enabled:  isSignedIn === true && isAdmin,
  });

  // ── DRY cache invalidation helper ────────────────────────────────────────
  const invalidateAll = (): void => {
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all() });
    queryClient.invalidateQueries({ queryKey: queryKeys.categories.all() });
  };

  // ── Save mutation (create or update) ─────────────────────────────────────
  const saveMutation = useMutation<unknown, Error, SaveMutationVariables>({
    mutationFn: ({ body, id }) =>
      id
        ? productService.update(id, body as Partial<CreateProductPayload>, { getToken })
        : productService.create(body as CreateProductPayload, { getToken }),
    onSuccess: () => {
      invalidateAll();
      setModalOpen(false);
      setEditing(null);
    },
  });

  // ── Delete mutation ───────────────────────────────────────────────────────
  const deleteMutation = useMutation<unknown, Error, number>({
    mutationFn: (productId: number) => productService.remove(productId, { getToken }),
    onSuccess:  () => invalidateAll(),
    onError:    (err) =>
      window.alert(err instanceof Error ? err.message : 'Delete failed'),
  });

  return {
    isSignedIn,
    isAdmin,
    meData,
    modalOpen,
    setModalOpen,
    editing,
    setEditing,
    products: data?.products ?? [],
    isLoading,
    saveMutation,
    deleteMutation,
  };
}
