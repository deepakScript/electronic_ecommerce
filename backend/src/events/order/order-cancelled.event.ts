// src/shared/events/order-cancelled.event.ts

import type { BaseEvent } from "@/events/base-events";
import { OrderEventType } from "@/events/order.events";

export interface OrderCancelledPayload {
  orderId: string;
  reason: string;
}

export type OrderCancelledEvent =
  BaseEvent<OrderCancelledPayload> & {
    eventType: OrderEventType.CANCELLED;
  };