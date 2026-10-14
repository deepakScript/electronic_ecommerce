/**
 * UserService — encapsulates all /api/users/* and /api/me API calls.
 *
 * SOLID:
 *  SRP — only user-related HTTP operations
 *  OCP — extend by subclassing; no modification needed
 *  DIP — depends on HttpClient, not raw fetch
 */

import { httpClient } from '@/lib/httpClient';
import type { AuthOpts, User } from '@/types';

interface UserResponse {
  user: User;
}

interface UserListResponse {
  users: User[];
}

interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
}

export class UserService {
  private static instance: UserService | null = null;

  private constructor() {}

  static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  /**
   * Fetch the currently authenticated user's profile from the backend.
   * Used to get the role (admin / support / user) for authorization.
   */
  getMe(opts: AuthOpts): Promise<UserResponse> {
    return httpClient.get<UserResponse>('/api/me', opts);
  }

  /**
   * Fetch any user by ID — own profile or admin.
   */
  getById(id: number, opts: AuthOpts): Promise<UserResponse> {
    return httpClient.get<UserResponse>(`/api/users/${id}`, opts);
  }

  /**
   * List all users — admin only.
   */
  getAll(opts: AuthOpts): Promise<UserListResponse> {
    return httpClient.get<UserListResponse>('/api/users', opts);
  }

  /**
   * Update user data — own profile or admin.
   */
  update(id: number, payload: UpdateUserPayload, opts: AuthOpts): Promise<UserResponse> {
    return httpClient.put<UserResponse>(`/api/users/${id}`, payload, opts);
  }

  /**
   * Delete a user — admin only.
   */
  remove(id: number, opts: AuthOpts): Promise<{ message: string }> {
    return httpClient.delete<{ message: string }>(`/api/users/${id}`, opts);
  }
}

export const userService = UserService.getInstance();
