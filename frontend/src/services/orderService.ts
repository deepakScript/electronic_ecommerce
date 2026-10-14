/**
 * OrderService — encapsulates all /api/orders/* API calls.
 *
 * SOLID:
 *  SRP — only order-related HTTP operations
 *  OCP — extend by subclassing; no modification needed
 *  DIP — depends on HttpClient, not raw fetch
 */

import { httpClient } from '@/lib/httpClient';
import type { AuthOpts, Order, CreateOrderPayload } from '@/types';

interface OrderListResponse {
  orders: Order[];
}

interface OrderDetailResponse {
  order: Order;
  items?: Order['orderItems'];
}

export class OrderService {
  private static instance: OrderService | null = null;

  private constructor() {}

  static getInstance(): OrderService {
    if (!OrderService.instance) {
      OrderService.instance = new OrderService();
    }
    return OrderService.instance;
  }

  /**
   * Place a new order.
   */
  create(payload: CreateOrderPayload, opts: AuthOpts): Promise<OrderDetailResponse> {
    return httpClient.post<OrderDetailResponse>('/api/orders', payload, opts);
  }

  /**
   * List orders — own orders for regular users, all orders for admin/support.
   */
  getAll(opts: AuthOpts): Promise<OrderListResponse> {
    return httpClient.get<OrderListResponse>('/api/orders', opts);
  }

  /**
   * Fetch a single order with its items.
   */
  getById(id: string | number, opts: AuthOpts): Promise<OrderDetailResponse> {
    return httpClient.get<OrderDetailResponse>(`/api/orders/${id}`, opts);
  }
}

export const orderService = OrderService.getInstance();
