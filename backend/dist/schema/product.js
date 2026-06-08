import { pgTable, serial, varchar, text, integer, real, timestamp } from 'drizzle-orm/pg-core';
import { categories } from './category.js';
export const products = pgTable('products', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 150 }).notNull(),
    description: text('description'),
    price: real('price').notNull(),
    stock: integer('stock').default(0),
    image: varchar('image', { length: 255 }),
    categoryId: integer('category_id')
        .references(() => categories.id)
        .notNull(),
    createdAt: timestamp('created_at').defaultNow(),
});
//# sourceMappingURL=product.js.map