import { db } from '../config/dbconnection.js';
import { outboxTable } from '../schema/outbox.js';
import { eq, asc } from 'drizzle-orm';

// Extracts the transaction type from drizzle's db.transaction callback,
// allowing us to call this function with either a full db connection or a tx.
type DrizzleTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export type OutboxEventInsert = {
  aggregateType: string; // e.g. 'Order'
  aggregateId: string;   // e.g. the order ID
  eventType: string;     // e.g. 'order.created'
  payload: Record<string, unknown>; // the full event envelope
};

/**
 * Insert an outbox event inside a transaction.
 * This MUST be called within a db.transaction() block so the outbox
 * write is atomic with the business logic.
 */
export const insertOutboxEvent = async (
  tx: DrizzleTx,
  event: OutboxEventInsert,
): Promise<void> => {
  await tx.insert(outboxTable).values({
    aggregateType: event.aggregateType,
    aggregateId: event.aggregateId,
    eventType: event.eventType,
    payload: event.payload,
  });
};

/**
 * Fetch a batch of unprocessed outbox events ordered by creation time (FIFO).
 */
export const getUnprocessedOutboxEvents = async (batchSize = 50) => {
  return db
    .select()
    .from(outboxTable)
    .where(eq(outboxTable.processed, false))
    .orderBy(asc(outboxTable.createdAt))
    .limit(batchSize);
};

/**
 * Mark a single outbox event as successfully published to Kafka.
 */
export const markOutboxEventProcessed = async (id: string): Promise<void> => {
  await db
    .update(outboxTable)
    .set({ processed: true })
    .where(eq(outboxTable.id, id));
};
