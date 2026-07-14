import { randomUUID } from 'crypto';
import { eq, inArray } from 'drizzle-orm';

import { db } from '../../config/dbconnection.js';
import { products } from '../../schema/product.js';
import { orders } from '../../schema/order.js';
import { Events } from '../../events/events.js';
import { insertOutboxEvent } from '../../outbox/outbox.repository.js';
import { logger } from '../../utils/logger.js';

export type ReserveStockItem = {
  productId: number;
  quantity: number;
  price: number;
};

// ---------------------------------------------------------------------------
// reserveStock
// ---------------------------------------------------------------------------
/**
 * Called when POST /inventory/reserve is hit OR when `order.created` event
 * is consumed.
 *
 * Atomically:
 *   1. Locks the product rows (FOR UPDATE) to prevent concurrent over-selling.
 *   2. Validates stock availability.
 *   3. Deducts stock.
 *   4. Updates order status → 'processing'.
 *   5. Writes `inventory.reserved` outbox event.
 *
 * On failure → compensating transaction: marks order 'cancelled' and writes
 * `order.cancelled` outbox event so downstream services can react.
 */
export const reserveStock = async (
  orderId: number,
  items: ReserveStockItem[],
  customerId: string,
  totalAmount: number,
  currency = 'USD',
): Promise<void> => {
  try {
    await db.transaction(async (tx) => {
      const productIds = items.map((i) => i.productId);

      // Lock rows so concurrent requests cannot read stale stock values
      const dbProducts = await tx
        .select()
        .from(products)
        .where(inArray(products.id, productIds))
        .for('update');

      const productMap = new Map(dbProducts.map((p) => [p.id, p]));

      // Validate
      for (const item of items) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }
        if ((product.stock ?? 0) < item.quantity) {
          throw new Error(
            `Insufficient stock for "${product.name}". Available: ${product.stock ?? 0}, Requested: ${item.quantity}`,
          );
        }
      }

      // Deduct stock
      for (const item of items) {
        const product = productMap.get(item.productId)!;
        await tx
          .update(products)
          .set({ stock: (product.stock ?? 0) - item.quantity })
          .where(eq(products.id, product.id));
      }

      // Advance order status
      await tx
        .update(orders)
        .set({ status: 'processing' })
        .where(eq(orders.id, orderId));

      // Outbox: inventory.reserved
      await insertOutboxEvent(tx, {
        aggregateType: 'Inventory',
        aggregateId: String(orderId),
        eventType: Events.INVENTORY_RESERVED,
        payload: {
          eventId: randomUUID(),
          eventType: Events.INVENTORY_RESERVED,
          version: 1,
          occurredAt: new Date().toISOString(),
          data: {
            orderId: String(orderId),
            customerId,
            items: items.map((i) => ({
              productId: String(i.productId),
              quantity: i.quantity,
              price: i.price,
            })),
            totalAmount,
            currency,
          },
        },
      });

      logger.info(`[InventoryService] Stock reserved for order ${orderId}`);
    });
  } catch (err) {
    logger.error(`[InventoryService] Stock reservation failed for order ${orderId}`, { error: err });

    // Compensating transaction: cancel the order
    await db.transaction(async (tx) => {
      await tx
        .update(orders)
        .set({ status: 'cancelled' })
        .where(eq(orders.id, orderId));

      await insertOutboxEvent(tx, {
        aggregateType: 'Order',
        aggregateId: String(orderId),
        eventType: Events.ORDER_CANCELLED,
        payload: {
          eventId: randomUUID(),
          eventType: Events.ORDER_CANCELLED,
          version: 1,
          occurredAt: new Date().toISOString(),
          data: {
            orderId: String(orderId),
            reason: err instanceof Error ? err.message : 'Stock reservation failed',
          },
        },
      });
    });

    throw err; // Re-throw so the caller (controller / consumer) knows it failed
  }
};
