import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { reserveStock } from './inventory.service.js';
import { getOrderById } from '../order/order.repository.js';
import { NotFoundError, BadRequestError } from '../../utils/CustomError.js';
import { z } from 'zod';

const reserveStockSchema = z.object({
  orderId: z.number({ error: 'orderId must be a number' }).int().positive(),
  customerId: z.string().min(1).optional(),
  currency: z.string().length(3).default('USD'),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1),
        price: z.number().positive(),
      }),
    )
    .nonempty('items must not be empty'),
});

/**
 * POST /api/v1/inventory/reserve
 *
 * Body: { orderId, items: [{ productId, quantity, price }] }
 *
 * Deducts stock and marks the order as 'processing'.
 * If stock is insufficient the order is cancelled.
 */
export const reserveInventory = asyncHandler(async (req: Request, res: Response) => {
  const body = reserveStockSchema.parse(req.body);

  // Verify the order exists
  const order = await getOrderById(body.orderId);
  if (!order) {
    throw new NotFoundError(`Order ${body.orderId} not found`);
  }

  if (order.status !== 'pending') {
    throw new BadRequestError(
      `Cannot reserve stock for order in status "${order.status}". Expected "pending".`,
    );
  }

  await reserveStock(body.orderId, body.items);

  res.status(200).json({
    message: 'Stock reserved successfully.',
    orderId: body.orderId,
  });
});
