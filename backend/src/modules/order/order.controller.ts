import type { Request, Response } from 'express';
import { asyncHandler } from '../../helpers/asyncHandler';
import { createOrder } from './order.service';
import { BadRequestError } from '../../core/CustomError';

export const createOrderController = asyncHandler(async (req: Request, res: Response) => {
  const { orderData, items } = req.body;

  if (!orderData || !items) {
    throw new BadRequestError('Invalid order data');
  }

  const newOrder = await createOrder(orderData, items);

  res.status(201).json({
    message: 'Order created and sent for processing',
    order: newOrder,
  });
});
