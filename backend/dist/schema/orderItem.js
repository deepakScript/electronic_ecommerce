import { pgTable, serial, integer, real } from 'drizzle-orm/pg-core';
import { orders } from './order.js';
import { products } from './product.js';
export const orderItems = pgTable('order_items', {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
        .references(() => orders.id)
        .notNull(),
    productId: integer('product_id')
        .references(() => products.id)
        .notNull(),
    quantity: integer('quantity').notNull(),
    price: real('price').notNull(),
});
//# sourceMappingURL=orderItem.js.map