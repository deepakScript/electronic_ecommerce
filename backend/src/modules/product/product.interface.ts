import type { InferSelectModel } from "drizzle-orm";
import { products } from '@/schema/product.js';

export interface CreateProductDTO {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  categoryId: number;
  createdAt: Date;
}

// This represents a complete row/document in your database
export type ProductEntity = InferSelectModel<typeof products>;