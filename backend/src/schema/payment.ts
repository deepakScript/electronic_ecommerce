import { pgTable, serial, integer, real, varchar, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { orders } from './order.js';

export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'completed', 'failed', 'refunded']);

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),

  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull()
    .unique(), // one payment record per order

  amount: real('amount').notNull(),

  currency: varchar('currency', { length: 3 }).default('USD').notNull(),

  status: paymentStatusEnum('status').default('pending').notNull(),

  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type PaymentInsert = typeof payments.$inferInsert;
