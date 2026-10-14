/**
 * Auth store — Zustand in-memory auth state.
 *
 * SRP: only holds the backend access token and user profile.
 * NOT persisted — tokens must never live in localStorage.
 * Clerk manages the session; this store bridges Clerk → backend JWT.
 */

import { create } from 'zustand';
import type { User } from '@/types';

interface AuthState {
  accessToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  /** Called after a successful login or token refresh. */
  setAuth: (token: string, user: User) => void;
  /** Called after a silent token refresh (user already known). */
  setAccessToken: (token: string) => void;
  /** Clears all auth state on logout. */
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isAuthenticated: false,

  setAuth(token: string, user: User) {
    set({ accessToken: token, user, isAuthenticated: true });
  },

  setAccessToken(token: string) {
    set({ accessToken: token, isAuthenticated: true });
  },

  clearAuth() {
    set({ accessToken: null, user: null, isAuthenticated: false });
  },
}));
