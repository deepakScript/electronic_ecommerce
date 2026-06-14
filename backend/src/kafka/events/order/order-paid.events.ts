
import type { BaseEvent } from "@/kafka/events/base-events";
import { OrderEventType } from "@/kafka/events/order.events";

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