import type {InferSelectModel} from "drizzle-orm";
import {orders} from '@/schema/order.js'

export interface CreateOrderDTO {
  userId: number;
  totalPrice: number;
  status?: 'pending' | 'shipped' | 'delivered';
  orderItems: CreateOrderItemDTO[];
}

export interface CreateOrderItemDTO {
  productId: number;
  quantity: number;
  price: number;
}

// This represents a complete row/document in your database
export type OrderEntity = InferSelectModel<typeof orders>;

export interface OrderCreatedEvent {
  eventId: string;
  eventType: string;
  version: number;
  occurredAt: string;
  data: {
    orderId: string;
    customerId: string;
    items: {
      productId: string;
      quantity: number;
      price: number;
    }[];
    totalAmount: number;
    currency: string;
  };
}

export interface OrderCompletedEvent {
  eventId: string;
  eventType: string;
  version: number;
  occurredAt: string;
  data: {
    orderId: string;
    deliveredAt: string;
  };
}
