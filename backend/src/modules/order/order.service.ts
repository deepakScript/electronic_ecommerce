import { eq, inArray } from 'drizzle-orm';

import { db } from '../../config/dbconnection.js';
import { products } from '../../schema/product.js';
import { orders } from '../../schema/order.js';
import { orderItems } from '../../schema/orderItem.js';
import { BadRequestError, CustomError, NotFoundError } from '../../utils/CustomError.js';
import type { OrderItemInsert } from './order.repository.js';

type CreateOrderData = {
  userId: number;
  totalPrice: number;
};

type CreateOrderItemInput = Omit<OrderItemInsert, 'orderId'>;

export const create = async (
  orderData: CreateOrderData,
  items: CreateOrderItemInput[],
) => {
  if (!items || items.length === 0) {
    throw new BadRequestError('At least one item is required in the order');
  }

  // ------------------------------------------------------------------
  // 1. Fetch products for validation (before opening the transaction)
  // ------------------------------------------------------------------
  const productIds = items.map((item) => item.productId);
  const dbProducts = await db
    .select()
    .from(products)
    .where(inArray(products.id, productIds));

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));

  // ------------------------------------------------------------------
  // 2. Business-rule validation (existence, stock, price, total)
  // ------------------------------------------------------------------
  let calculatedTotal = 0;

  for (const item of items) {
    const product = productMap.get(item.productId);

    if (!product) {
      throw new NotFoundError(`Product with ID ${item.productId} not found`);
    }

    if (product.stock === null || product.stock < item.quantity) {
      throw new BadRequestError(
        `Insufficient stock for "${product.name}". Available: ${product.stock ?? 0}, Requested: ${item.quantity}`,
      );
    }

    if (Math.abs(product.price - item.price) > 0.001) {
      throw new BadRequestError(
        `Price mismatch for "${product.name}". Expected: ${product.price}, Got: ${item.price}`,
      );
    }

    calculatedTotal += item.price * item.quantity;
  }

  if (Math.abs(calculatedTotal - orderData.totalPrice) > 0.01) {
    throw new BadRequestError(
      `Total price mismatch. Calculated: ${calculatedTotal.toFixed(2)}, Provided: ${orderData.totalPrice.toFixed(2)}`,
    );
  }

  // ------------------------------------------------------------------
  // 3. Single atomic transaction
  //    A. Deduct stock
  //    B. Insert order
  //    C. Insert order items
  // ------------------------------------------------------------------
  const newOrder = await db.transaction(async (tx) => {
    // A. Deduct stock
    for (const item of items) {
      const product = productMap.get(item.productId)!;
      const newStock = (product.stock ?? 0) - item.quantity;
      await tx
        .update(products)
        .set({ stock: newStock })
        .where(eq(products.id, product.id));
    }

    // B. Insert order
    const [order] = await tx
      .insert(orders)
      .values({
        userId: orderData.userId,
        totalPrice: orderData.totalPrice,
        status: 'pending',
      })
      .returning();

    if (!order) {
      throw new CustomError('Order creation failed', 500);
    }

    // C. Insert order items
    const orderItemsData = items.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      quantity: item.quantity,
      price: item.price,
    }));

    await tx.insert(orderItems).values(orderItemsData);

    return order;
  });

  return newOrder;
};

// ---------------------------------------------------------------------------
// completeOrder
// ---------------------------------------------------------------------------
/**
 * Marks an order as delivered.
 */
export const completeOrder = async (orderId: number) => {
  const [order] = await db
    .update(orders)
    .set({ status: 'delivered' })
    .where(eq(orders.id, orderId))
    .returning();

  if (!order) {
    throw new CustomError('Order not found', 404);
  }

  return order;
};
