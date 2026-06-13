
import type { InferSelectModel } from 'drizzle-orm';
import { categories } from '@/schema/category.js';

export interface CreateCategoryDTO {
    id: number;
  name: string;
}

export type CategoryEntity = InferSelectModel<typeof categories>;