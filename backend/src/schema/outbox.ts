import { pgTable, uuid, text, timestamp, jsonb, boolean } from 'drizzle-orm/pg-core';

export const outboxTable = pgTable('outbox', {
  id: uuid('id').defaultRandom().primaryKey(),
  aggregateType: text('aggregate_type').notNull(), // e.g., 'User'
  aggregateId: text('aggregate_id').notNull(),     // e.g., user UUID
  eventType: text('event_type').notNull(),         // e.g., 'user.created'
  payload: jsonb('payload').notNull(),             // The actual event data
  processed: boolean('processed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});