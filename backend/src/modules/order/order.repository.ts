import { db } from '../../config/dbconnection';
import { orders } from '../../schema/order';
import { orderItems } from '../../schema/orderItem';
import { eq } from 'drizzle-orm';

export const createOrderInDB = async (orderData: any) => {
  const [newOrder] = await db.insert(orders).values(orderData).returning();
  return newOrder;
};

export const createOrderItemsInDB = async (items: any[]) => {
  const newItems = await db.insert(orderItems).values(items).returning();
  return newItems;
};

export const getOrderById = async (orderId: number) => {
  const order = await db.select().from(orders).where(eq(orders.id, orderId));
  return order[0];
};
