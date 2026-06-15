// cart.repository.ts
import { db } from "@/config/dbconnection.js";
import { cart } from "@/schema/cart.js";
import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";

export const CartRepository = {
  findByUser: async (userId: number) => {
    return db.select().from(cart).where(eq(cart.userId, userId));
  },

  findById: async (id: number) => {
    const [item] = await db.select().from(cart).where(eq(cart.id, id));
    return item;
  },

  upsertItem: async (userId: number, productId: number, quantity: number) => {
    return db
      .insert(cart)
      .values({ userId, productId, quantity })
      .onConflictDoUpdate({
        target: [cart.userId, cart.productId],
        set: {
          quantity: sql`${cart.quantity} + EXCLUDED.quantity`,
        },
      })
      .returning();
  },

  updateQuantity: async (itemId: number, quantity: number) => {
    return db
      .update(cart)
      .set({ quantity: sql`${cart.quantity} + ${quantity}` })
      .where(eq(cart.id, itemId))
      .returning();
  },

  deleteItem: async (itemId: number) => {
    return db.delete(cart).where(eq(cart.id, itemId));
  },

  clearByUser: async (userId: number) => {
    return db.delete(cart).where(eq(cart.userId, userId));
  }
};