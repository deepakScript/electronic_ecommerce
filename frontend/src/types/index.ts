/**
 * Shared domain types mirroring the backend DTOs.
 * Single source of truth for all frontend type-safe operations.
 */

// ─── Auth ─────────────────────────────────────────────────────────────────────

export type UserRole = 'user' | 'admin' | 'support';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  user: User;
}

export interface RegisterResult {
  user: Partial<User>;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

// ─── Product ──────────────────────────────────────────────────────────────────

export interface Product {
  id: number;
  name: string;
  description: string;
  /** Price in cents */
  priceCents: number;
  stock: number;
  image: string;
  categoryId: number;
  createdAt?: string;
}

export interface CreateProductPayload {
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  categoryId: number;
}

export interface ProductFilters {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
  /** Internal flag used to differentiate admin vs public cache keys */
  admin?: boolean;
}

// ─── Category ─────────────────────────────────────────────────────────────────

export interface Category {
  id: number;
  name: string;
}

export interface CreateCategoryPayload {
  name: string;
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

export interface CartItem {
  id: number;
  productId: number;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
}

export interface AddToCartPayload {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}

// ─── Order ────────────────────────────────────────────────────────────────────

export type OrderStatus = 'pending' | 'shipped' | 'delivered' | 'paid';

export interface OrderItem {
  productId: number;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  userId: number;
  totalPrice: number;
  status: OrderStatus;
  orderItems: OrderItem[];
  createdAt?: string;
}

export interface CreateOrderPayload {
  orderItems: OrderItem[];
  totalPrice: number;
}

// ─── Local cart (Zustand) ─────────────────────────────────────────────────────

export interface LocalCartItem {
  productId: number;
  quantity: number;
}

// ─── HTTP layer ───────────────────────────────────────────────────────────────

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  getToken?: () => Promise<string | null>;
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
}

/** Common opts for authenticated requests */
export interface AuthOpts {
  getToken: () => Promise<string | null>;
}
