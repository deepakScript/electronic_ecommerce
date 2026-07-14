import { randomUUID } from 'crypto';
import { eq } from 'drizzle-orm';

import { db } from '../../config/dbconnection.js';
import { payments } from '../../schema/payment.js';
import { orders } from '../../schema/order.js';
import { Events } from '../../events/events.js';
import { insertOutboxEvent } from '../../outbox/outbox.repository.js';
import { CustomError, BadRequestError } from '../../utils/CustomError.js';
import { logger } from '../../utils/logger.js';

// ---------------------------------------------------------------------------
// initiatePayment
// ---------------------------------------------------------------------------
/**
 * Called when POST /payments is hit OR when `inventory.reserved` is consumed.
 *
 * Atomically (inside a DB transaction):
 *   1. Validates the order is in 'processing' state.
 *   2. Guards against duplicate payments (idempotent — skips if already initiated).
 *   3. Creates the `payments` record with status 'pending'.
 *   4. Writes `payment.created` outbox event for the payment gateway to pick up.
 */
export const initiatePayment = async (
  orderId: number,
  amount: number,
  currency = 'USD',
): Promise<void> => {
  await db.transaction(async (tx) => {
    // 1. Validate order exists and is in the right state
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .for('update'); // lock the row

    if (!order) {
      throw new CustomError(`Order ${orderId} not found`, 404);
    }

    if (order.status !== 'processing') {
      throw new BadRequestError(
        `Cannot initiate payment for order in status "${order.status}". Expected "processing".`,
      );
    }

    // 2. Idempotency: skip if payment already exists
    const [existingPayment] = await tx
      .select({ id: payments.id })
      .from(payments)
      .where(eq(payments.orderId, orderId));

    if (existingPayment) {
      logger.warn(`[PaymentService] Payment already initiated for order ${orderId}, skipping.`);
      return;
    }

    // 3. Create payment record
    const [payment] = await tx
      .insert(payments)
      .values({
        orderId,
        amount,
        currency,
        status: 'pending',
      })
      .returning();

    if (!payment) {
      throw new CustomError('Payment creation failed', 500);
    }

    // 4. Outbox: payment.created (picked up by the outbox relay → Kafka → payment gateway)
    await insertOutboxEvent(tx, {
      aggregateType: 'Payment',
      aggregateId: String(payment.id),
      eventType: Events.PAYMENT_CREATED,
      payload: {
        eventId: randomUUID(),
        eventType: Events.PAYMENT_CREATED,
        version: 1,
        occurredAt: new Date().toISOString(),
        data: {
          paymentId: String(payment.id),
          orderId: String(orderId),
          amount,
          currency,
          status: 'pending',
        },
      },
    });

    logger.info(`[PaymentService] Payment ${payment.id} initiated for order ${orderId} (${currency} ${amount})`);
  });
};
