/**
 * AuthService — encapsulates all /api/auth/* API calls.
 *
 * SOLID:
 *  SRP — only auth-related HTTP operations
 *  OCP — extend by subclassing; no modification needed
 *  DIP — depends on HttpClient, not raw fetch
 */

import { httpClient } from '@/lib/httpClient';
import type { AuthOpts, AuthTokens, LoginPayload, RegisterPayload, RegisterResult } from '@/types';

export class AuthService {
  private static instance: AuthService | null = null;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Authenticate user and receive JWT + user profile.
   */
  login(payload: LoginPayload): Promise<AuthTokens> {
    return httpClient.post<AuthTokens>('/api/auth/login', payload);
  }

  /**
   * Create a new account.
   */
  register(payload: RegisterPayload): Promise<RegisterResult> {
    return httpClient.post<RegisterResult>('/api/auth/register', payload);
  }

  /**
   * Exchange the httpOnly refresh-token cookie for a new access token.
   */
  refreshToken(): Promise<{ accessToken: string }> {
    return httpClient.post<{ accessToken: string }>('/api/auth/refresh');
  }

  /**
   * Invalidate the server-side refresh token.
   */
  logout(opts: AuthOpts): Promise<{ message: string }> {
    return httpClient.post<{ message: string }>('/api/auth/logout', undefined, opts);
  }
}

export const authService = AuthService.getInstance();
