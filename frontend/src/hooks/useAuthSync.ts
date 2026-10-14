/**
 * useAuthSync — syncs Clerk authentication with the custom backend.
 *
 * On sign-in: fetches the backend user profile and populates authStore.
 * On sign-out: clears authStore.
 *
 * Mount once at the App root (inside ClerkProvider + QueryClientProvider).
 */

import { useEffect } from 'react';
import { useAuth as useClerkAuth } from '@clerk/react';
import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { queryKeys } from '@/lib/queryKeys';
import type { User } from '@/types';

interface UseAuthSyncReturn {
  isLoaded:   boolean;
  isSignedIn: boolean | undefined;
  user:       User | null;
}

export function useAuthSync(): UseAuthSyncReturn {
  const { getToken, isSignedIn, isLoaded } = useClerkAuth();
  const setAuth   = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const { data: meData } = useQuery({
    queryKey: queryKeys.users.me(),
    queryFn:  () => userService.getMe({ getToken }),
    enabled:  isLoaded === true && isSignedIn === true,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      clearAuth();
      return;
    }

    if (meData?.user) {
      void getToken().then((token) => {
        if (token) setAuth(token, meData.user);
      });
    }
  }, [isLoaded, isSignedIn, meData, getToken, setAuth, clearAuth]);

  return {
    isLoaded,
    isSignedIn,
    user: meData?.user ?? null,
  };
}
