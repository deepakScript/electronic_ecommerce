import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { create } from './order.service.js';
import { createOrderSchema } from '../../validation/order.validation.js';

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const { items, totalPrice } = createOrderSchema.parse(req.body);

  const newOrder = await create({ userId: req.user.id, totalPrice }, items);

  res.status(201).json({
    message: 'Order created and published for processing',
    order: newOrder,
  });
});
