// category.controller.ts
import type { Request, Response } from 'express';
import { CategoryService } from './category.service.js';
import { asyncHandler } from '@/helpers/asyncHandler.js';
import { createCategorySchema, updateCategorySchema } from '@/validation/category.validation.js';

export const CategoryController = {
  getAll: asyncHandler(async (_req: Request, res: Response) => {
    const data = await CategoryService.getAll();
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const parsed = createCategorySchema.parse(req.body);
    const data = await CategoryService.create(parsed);

    res.status(201).json({ success: true, data });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const parsed = updateCategorySchema.parse(req.body);

    const data = await CategoryService.update(id, parsed);
    res.json({ success: true, data });
  }),

  delete: asyncHandler(async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    await CategoryService.delete(id);
    res.status(204).send();
  }),
};
