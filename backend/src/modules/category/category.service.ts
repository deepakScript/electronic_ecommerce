// category.service.ts
import type { CreateCategoryDTO } from './category.interface.js';
import { findAll, findById, create, update, deleteCategory } from './category.repository.js';
import { ApiError, ErrorType } from '@/utils/ApiError.js';

export const CategoryService = {
  getAll: async () => {
    return findAll();
  },

  create: async (data: CreateCategoryDTO ) => {
    // optional: enforce unique name
    const existing = await findAll();
    if (existing.find((c) => c.name === data.name)) {
      throw new ApiError(ErrorType.BAD_REQUEST, 400, 'Category already exists');
    }

    return create(data);
  },

  update: async (id: number, data: Partial<CreateCategoryDTO>) => {
    const existing = await findById(id);
    if (!existing.length) {
      throw new ApiError(ErrorType.NOT_FOUND, 404, 'Category not found');
    }

    return update(id, data);
  },

  delete: async (id: number) => {
    const existing = await findById(id);
    if (!existing.length) {
      throw new ApiError(ErrorType.NOT_FOUND, 404, 'Category not found');
    }

    await deleteCategory(id);
  },
};
