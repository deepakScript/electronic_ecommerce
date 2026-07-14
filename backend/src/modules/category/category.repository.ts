// category.repository.ts
import { db } from "@/config/dbconnection.js";
import { categories } from "@/schema/category.js";
import { eq } from "drizzle-orm";
import type { CategoryEntity } from "./category.interface.js";

export const findAll = async () => {
    return db.select().from(categories);
  }

  export const findById = async (id: number) => {
    return db.select().from(categories).where(eq(categories.id, id));
  }

  export const create = async (data: CategoryEntity) => {
    return db.insert(categories).values(data).returning();
  }

  export const update = async (id: number, data: Partial<CategoryEntity>) => {
    return db
      .update(categories)
      .set(data)
      .where(eq(categories.id, id))
      .returning();
  } 

  export const deleteCategory = async (id: number) => {
    return db.delete(categories).where(eq(categories.id, id));
  }