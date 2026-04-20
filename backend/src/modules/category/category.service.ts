// category.service.ts
import { findAll, findById, create, update, deleteCategory } from './category.repository.js';
import { ApiError, ErrorType } from '@/core/ApiError.js';

export const CategoryService = {
  getAll: async () => {
    return findAll();
  },

  create: async (data: any) => {
    // optional: enforce unique name
    const existing = await findAll();
    if (existing.find((c) => c.name === data.name)) {
      throw new ApiError(ErrorType.BAD_REQUEST, 400, 'Category already exists');
    }

    return create(data);
  },

  update: async (id: number, data: any) => {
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
