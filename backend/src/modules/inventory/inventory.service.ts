import { eq, inArray } from 'drizzle-orm';

import { db } from '../../config/dbconnection.js';
import { products } from '../../schema/product.js';
import { orders } from '../../schema/order.js';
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
 * Called when POST /inventory/reserve is hit.
 *
 * Atomically:
 *   1. Locks the product rows (FOR UPDATE) to prevent concurrent over-selling.
 *   2. Validates stock availability.
 *   3. Deducts stock.
 *   4. Updates order status → 'processing'.
 *
 * On failure → compensating transaction: marks order 'cancelled'.
 */
export const reserveStock = async (
  orderId: number,
  items: ReserveStockItem[],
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

      logger.info(`[InventoryService] Stock reserved for order ${orderId}`);
    });
  } catch (err) {
    logger.error(`[InventoryService] Stock reservation failed for order ${orderId}`, { error: err });

    // Compensating transaction: cancel the order
    await db
      .update(orders)
      .set({ status: 'cancelled' })
      .where(eq(orders.id, orderId));

    throw err; // Re-throw so the caller knows it failed
  }
};
