// src/modules/order/entities/order.entity.ts

export interface Order {
  id: string;
  userId: string;
  totalAmount: number;
  status:
    | "CREATED"
    | "PAID"
    | "COMPLETED"
    | "CANCELLED";

  items: {
    productId: string;
    quantity: number;
    price: number;
  }[];
}