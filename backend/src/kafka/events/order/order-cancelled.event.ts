// src/shared/events/order-cancelled.event.ts

import type { BaseEvent } from "@/kafka/events/base-events";
import { OrderEventType } from "@/kafka/events/order.events";

export interface OrderCancelledPayload {
  orderId: string;
  reason: string;
}

export type OrderCancelledEvent =
  BaseEvent<OrderCancelledPayload> & {
    eventType: OrderEventType.CANCELLED;
  };