// src/shared/events/order-completed.event.ts

import type { BaseEvent } from "@/kafka/events/base-events";
import { OrderEventType } from "@/kafka/events/order.events";

export interface OrderCompletedPayload {
  orderId: string;
  deliveredAt: string;
}

export type OrderCompletedEvent =
  BaseEvent<OrderCompletedPayload> & {
    eventType: OrderEventType.COMPLETED;
  };