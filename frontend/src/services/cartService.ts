/**
 * CartService — encapsulates all /api/cart/* API calls.
 *
 * SOLID:
 *  SRP — only cart-related HTTP operations
 *  OCP — extend by subclassing; no modification needed
 *  DIP — depends on HttpClient, not raw fetch
 */

import { httpClient } from '@/lib/httpClient';
import type {
  AuthOpts,
  Cart,
  CartItem,
  AddToCartPayload,
  UpdateCartItemPayload,
} from '@/types';

interface CartResponse {
  success: boolean;
  data: Cart;
}

interface CartItemResponse {
  success: boolean;
  data: CartItem;
}

interface CartActionResponse {
  success: boolean;
}

export class CartService {
  private static instance: CartService | null = null;

  private constructor() {}

  static getInstance(): CartService {
    if (!CartService.instance) {
      CartService.instance = new CartService();
    }
    return CartService.instance;
  }

  /**
   * Fetch the authenticated user's server-side cart.
   */
  getCart(opts: AuthOpts): Promise<CartResponse> {
    return httpClient.get<CartResponse>('/api/cart', opts);
  }

  /**
   * Add a product to the cart (or increment its quantity).
   */
  addItem(payload: AddToCartPayload, opts: AuthOpts): Promise<CartItemResponse> {
    return httpClient.post<CartItemResponse>('/api/cart/add', payload, opts);
  }

  /**
   * Update the quantity of a specific cart item.
   */
  updateItem(itemId: number, payload: UpdateCartItemPayload, opts: AuthOpts): Promise<CartItemResponse> {
    return httpClient.put<CartItemResponse>(`/api/cart/${itemId}`, payload, opts);
  }

  /**
   * Remove a single item from the cart.
   */
  removeItem(itemId: number, opts: AuthOpts): Promise<CartActionResponse> {
    return httpClient.delete<CartActionResponse>(`/api/cart/${itemId}`, opts);
  }

  /**
   * Remove all items from the cart.
   */
  clearCart(opts: AuthOpts): Promise<CartActionResponse> {
    return httpClient.delete<CartActionResponse>('/api/cart', opts);
  }
}

export const cartService = CartService.getInstance();
