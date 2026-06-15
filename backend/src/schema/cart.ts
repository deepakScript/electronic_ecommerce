import { pgTable, serial, integer, unique } from 'drizzle-orm/pg-core';
import { users } from './user.js';
import { products } from './product.js';

export const cart = pgTable('cart', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, {onDelete: 'cascade'})
    .notNull(),
  productId: integer('product_id')
    .references(() => products.id, {onDelete: 'cascade'})
    .notNull(),
  quantity: integer('quantity').notNull(),
},(table) => ({
  uniqueUserProduct : unique("unique_user_product").on(table.userId, table.productId)
}));
