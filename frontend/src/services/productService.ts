/**
 * ProductService — encapsulates all /api/products/* API calls.
 *
 * SOLID:
 *  SRP — only product-related HTTP operations
 *  OCP — extend by subclassing; no modification needed
 *  DIP — depends on HttpClient, not raw fetch
 */

import { httpClient } from '@/lib/httpClient';
import type {
  AuthOpts,
  Product,
  ProductFilters,
  CreateProductPayload,
} from '@/types';

interface ProductListResponse {
  products: Product[];
}

interface ProductDetailResponse {
  product: Product;
}

export class ProductService {
  private static instance: ProductService | null = null;

  private constructor() {}

  static getInstance(): ProductService {
    if (!ProductService.instance) {
      ProductService.instance = new ProductService();
    }
    return ProductService.instance;
  }

  /**
   * Fetch the product catalogue with optional filters.
   * Builds query string only for defined filter values.
   */
  getAll(filters: ProductFilters = {}, opts?: AuthOpts): Promise<ProductListResponse> {
    const params = new URLSearchParams();

    if (filters.category) params.set('category', filters.category);
    if (filters.search)   params.set('search',   filters.search);
    if (filters.page)     params.set('page',      String(filters.page));
    if (filters.limit)    params.set('limit',     String(filters.limit));

    const qs   = params.toString();
    const path = qs ? `/api/products?${qs}` : '/api/products';

    return httpClient.get<ProductListResponse>(path, opts);
  }

  /**
   * Fetch a single product by numeric ID or slug.
   */
  getById(idOrSlug: string | number, opts?: AuthOpts): Promise<ProductDetailResponse> {
    return httpClient.get<ProductDetailResponse>(`/api/products/${idOrSlug}`, opts);
  }

  /**
   * Create a product — admin only.
   */
  create(payload: CreateProductPayload, opts: AuthOpts): Promise<Product> {
    return httpClient.post<Product>('/api/products', payload, opts);
  }

  /**
   * Update a product — admin only.
   */
  update(id: number, payload: Partial<CreateProductPayload>, opts: AuthOpts): Promise<Product> {
    return httpClient.put<Product>(`/api/products/${id}`, payload, opts);
  }

  /**
   * Delete a product — admin only.
   */
  remove(id: number, opts: AuthOpts): Promise<{ message: string }> {
    return httpClient.delete<{ message: string }>(`/api/products/${id}`, opts);
  }
}

export const productService = ProductService.getInstance();
