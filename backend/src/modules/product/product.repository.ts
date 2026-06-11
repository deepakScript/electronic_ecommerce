// src/modules/product/product.repository.ts
import { db } from '@/config/dbconnection.js';
import { products } from '@/schema/product.js';
import { eq, ilike, and } from 'drizzle-orm';
import type { ProductEntity } from './product.interface';

// 🔍 GET ALL (with pagination + filtering)
export async function findAll(query: any) {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (query.category) {
    conditions.push(eq(products.categoryId, Number(query.category)));
  }

  if (query.search) {
    conditions.push(ilike(products.name, `%${query.search}%`));
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;

  return db.select().from(products).where(whereClause).limit(limit).offset(offset);
}

// 🔍 GET BY ID
export async function findById(id: string) {
  const result = await db
    .select()
    .from(products)
    .where(eq(products.id, Number(id)))
    .limit(1);

  return result[0] || null;
}

// ➕ CREATE
export async function create(data: ProductEntity) {
  const result = await db
    .insert(products)
    .values({
      ...data,
      createdAt: new Date(),
    })
    .returning();

  return result[0];
}

// ✏️ UPDATE
export async function update(id: string, data: Partial<ProductEntity>) {
  const result = await db
    .update(products)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(products.id, Number(id)))
    .returning();

  return result[0];
}

// ❌ DELETE
export async function remove(id: string) {
  return db.delete(products).where(eq(products.id, Number(id)));
}
