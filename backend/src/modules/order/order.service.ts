import { randomUUID } from 'crypto';
import { eq, inArray } from 'drizzle-orm';

import { db } from '../../config/dbconnection.js';
import { products } from '../../schema/product.js';
import { orders } from '../../schema/order.js';
import { orderItems } from '../../schema/orderItem.js';
import { Events } from '../../events/events.js';
import { BadRequestError, CustomError, NotFoundError } from '../../utils/CustomError.js';
import { insertOutboxEvent } from '../../outbox/outbox.repository.js';
import type { OrderItemInsert } from './order.repository.js';
import { getOrderById, updateOrderStatusInDB } from './order.repository.js';
import type { OrderCreatedEvent, OrderCompletedEvent } from './order.interface.js';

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
  //    D. Write outbox event  ← replaces direct Kafka call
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

    // D. Write outbox event (atomic with the order insert)
    //    The outbox relay will pick this up and publish to Kafka asynchronously.
    const eventPayload: OrderCreatedEvent = {
      eventId: randomUUID(),
      eventType: Events.ORDER_CREATED,
      version: 1,
      occurredAt: new Date().toISOString(),
      data: {
        orderId: String(order.id),
        customerId: String(orderData.userId),
        items: orderItemsData.map((i) => ({
          productId: String(i.productId),
          quantity: i.quantity,
          price: i.price,
        })),
        totalAmount: order.totalPrice,
        currency: 'USD',
      },
    };

    await insertOutboxEvent(tx, {
      aggregateType: 'Order',
      aggregateId: String(order.id),
      eventType: Events.ORDER_CREATED,
      payload: eventPayload as unknown as Record<string, unknown>,
    });

    return order;
  });

  return newOrder;
};

// ---------------------------------------------------------------------------
// completeOrder
// ---------------------------------------------------------------------------
/**
 * Marks an order as delivered and writes an `order.completed` outbox event,
 * both atomically in a single DB transaction.
 */
export const completeOrder = async (orderId: number) => {
  const deliveredAt = new Date().toISOString();

  return await db.transaction(async (tx) => {
    const [order] = await tx
      .update(orders)
      .set({ status: 'delivered' })
      .where(eq(orders.id, orderId))
      .returning();

    if (!order) {
      throw new CustomError('Order not found', 404);
    }

    const eventPayload: OrderCompletedEvent = {
      eventId: randomUUID(),
      eventType: Events.ORDER_COMPLETED,
      version: 1,
      occurredAt: deliveredAt,
      data: {
        orderId: String(orderId),
        deliveredAt,
      },
    };

    await insertOutboxEvent(tx, {
      aggregateType: 'Order',
      aggregateId: String(orderId),
      eventType: Events.ORDER_COMPLETED,
      payload: eventPayload as unknown as Record<string, unknown>,
    });

    return order;
  });
};

// ---------------------------------------------------------------------------
// handleOrderEvent — called by the Kafka consumer
// ---------------------------------------------------------------------------
export const handleOrderEvent = async (eventType: string, message: unknown) => {
  if (!message || typeof message !== 'object') {
    console.warn(`[OrderService] Skipping invalid event on "${eventType}"`);
    return;
  }

  if (eventType === Events.ORDER_CREATED) {
    const event = message as Partial<OrderCreatedEvent>;
    console.log('[OrderService] Received order.created event:', event.data);
    return;
  }

  if (eventType === Events.ORDER_COMPLETED) {
    const event = message as Partial<OrderCompletedEvent>;
    const orderId = Number(event.data?.orderId);

    if (!Number.isFinite(orderId)) {
      console.warn('[OrderService] Skipping order.completed event — invalid orderId');
      return;
    }

    const existingOrder = await getOrderById(orderId);

    if (!existingOrder) {
      throw new CustomError(`Order ${orderId} not found`, 404);
    }

    await updateOrderStatusInDB(orderId, 'delivered');
    console.log('[OrderService] Order marked as delivered:', orderId);
  }
};
