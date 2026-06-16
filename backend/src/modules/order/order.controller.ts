import type { Request, Response } from 'express';
import { asyncHandler } from '../../helpers/asyncHandler';
import { createOrder } from './order.service';
import { BadRequestError } from '../../utils/CustomError';

export const createOrderController = asyncHandler(async (req: Request, res: Response) => {
  const { orderData, items } = req.body;

  if (!orderData || !items) {
    throw new BadRequestError('Invalid order data');
  }

  const newOrder = await createOrder(orderData, items);

  res.status(201).json({
    message: 'Order created and published for processing',
    order: newOrder,
  });
});
