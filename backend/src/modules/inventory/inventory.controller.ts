import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { reserveStock } from './inventory.service.js';
import { getOrderById } from '../order/order.repository.js';
import { NotFoundError, BadRequestError } from '../../utils/CustomError.js';
import { z } from 'zod';

const reserveStockSchema = z.object({
  orderId: z.number({ error: 'orderId must be a number' }).int().positive(),
  customerId: z.string().min(1),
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
 * Body: { orderId, customerId, items: [{ productId, quantity, price }] }
 *
 * Deducts stock and emits `inventory.reserved` via the outbox.
 * If stock is insufficient the order is cancelled and `order.cancelled` is emitted.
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

  const totalAmount = body.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  await reserveStock(
    body.orderId,
    body.items,
    body.customerId,
    totalAmount,
    body.currency,
  );

  res.status(200).json({
    message: 'Stock reserved successfully. Inventory event queued for publishing.',
    orderId: body.orderId,
  });
});
