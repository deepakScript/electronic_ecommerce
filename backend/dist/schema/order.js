import { pgTable, serial, integer, real, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { users } from './user.js';
export const orderStatusEnum = pgEnum('order_status', ['pending', 'shipped', 'delivered']);
export const orders = pgTable('orders', {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
        .references(() => users.id)
        .notNull(),
    totalPrice: real('total_price').notNull(),
    status: orderStatusEnum('status').default('pending'),
    createdAt: timestamp('created_at').defaultNow(),
});
//# sourceMappingURL=order.js.map