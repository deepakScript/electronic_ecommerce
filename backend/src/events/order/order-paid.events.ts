
import type { BaseEvent } from "@/events/base-events";
import { OrderEventType } from "@/events/order.events";

export interface OrderPaidPayload {
  orderId: string;
  paymentId: string;
  amount: number;
  paymentMethod: string;
}

export type OrderPaidEvent =
  BaseEvent<OrderPaidPayload> & {
    eventType: OrderEventType.PAID;
  };