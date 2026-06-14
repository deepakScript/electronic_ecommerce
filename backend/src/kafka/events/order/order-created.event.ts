// src/shared/events/order-created.event.ts

import type { BaseEvent } from "@/kafka/events/base-events";
import { OrderEventType } from "@/kafka/events/order.events";

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface OrderCreatedPayload {
  orderId: string;
  customerId: string;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
}

export type OrderCreatedEvent =
  BaseEvent<OrderCreatedPayload> & {
    eventType: OrderEventType.CREATED;
  };