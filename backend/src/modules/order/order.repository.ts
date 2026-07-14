import { db } from '../../config/dbconnection.js';
import { orders } from '../../schema/order.js';
import { orderItems } from '../../schema/orderItem.js';
import { eq } from 'drizzle-orm';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export type OrderInsert = {
  userId: number;
  totalPrice: number;
  status: OrderStatus;
};

export type OrderItemInsert = {
  orderId: number;
  productId: number;
  quantity: number;
  price: number;
};

export const createOrderInDB = async (orderData: OrderInsert) => {
  const [newOrder] = await db.insert(orders).values(orderData).returning();
  return newOrder;
};

export const createOrderItemsInDB = async (items: OrderItemInsert[]) => {
  const newItems = await db.insert(orderItems).values(items).returning();
  return newItems;
};

export const getOrderById = async (orderId: number) => {
  const order = await db.select().from(orders).where(eq(orders.id, orderId));
  return order[0];
};

export const updateOrderStatusInDB = async (
  orderId: number,
  status: OrderStatus,
) => {
  const [updatedOrder] = await db
    .update(orders)
    .set({ status })
    .where(eq(orders.id, orderId))
    .returning();
  return updatedOrder;
};
