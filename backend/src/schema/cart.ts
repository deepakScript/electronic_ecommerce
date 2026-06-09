import { pgTable, serial, integer } from 'drizzle-orm/pg-core';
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
});
