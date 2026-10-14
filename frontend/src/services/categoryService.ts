/**
 * CategoryService — encapsulates all /api/categories/* API calls.
 *
 * SOLID:
 *  SRP — only category-related HTTP operations
 *  OCP — extend by subclassing; no modification needed
 *  DIP — depends on HttpClient, not raw fetch
 */

import { httpClient } from '@/lib/httpClient';
import type { AuthOpts, Category, CreateCategoryPayload } from '@/types';

interface CategoryListResponse {
  categories: Category[];
}

export class CategoryService {
  private static instance: CategoryService | null = null;

  private constructor() {}

  static getInstance(): CategoryService {
    if (!CategoryService.instance) {
      CategoryService.instance = new CategoryService();
    }
    return CategoryService.instance;
  }

  /**
   * Fetch all categories — public endpoint, no auth required.
   */
  getAll(): Promise<CategoryListResponse> {
    return httpClient.get<CategoryListResponse>('/api/categories');
  }

  /**
   * Create a category — admin only.
   */
  create(payload: CreateCategoryPayload, opts: AuthOpts): Promise<Category> {
    return httpClient.post<Category>('/api/categories', payload, opts);
  }

  /**
   * Update a category — admin only.
   */
  update(id: number, payload: CreateCategoryPayload, opts: AuthOpts): Promise<Category> {
    return httpClient.put<Category>(`/api/categories/${id}`, payload, opts);
  }

  /**
   * Delete a category — admin only.
   */
  remove(id: number, opts: AuthOpts): Promise<{ message: string }> {
    return httpClient.delete<{ message: string }>(`/api/categories/${id}`, opts);
  }
}

export const categoryService = CategoryService.getInstance();
