import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { initiatePayment } from './payment.service.js';
import { z } from 'zod';

const initiatePaymentSchema = z.object({
  orderId: z.number({ error: 'orderId must be a number' }).int().positive(),
  amount: z.number({ error: 'amount must be a number' }).positive('Amount must be positive'),
  currency: z.string().length(3, 'Currency must be a 3-letter ISO code').default('USD'),
});

/**
 * POST /api/v1/payments
 *
 * Body: { orderId, amount, currency? }
 *
 * Creates a payment record in 'pending' state and emits `payment.created`
 * via the outbox so an external payment gateway consumer can pick it up.
 *
 * Idempotent — calling it twice for the same orderId is a no-op.
 */
export const createPayment = asyncHandler(async (req: Request, res: Response) => {
  const body = initiatePaymentSchema.parse(req.body);

  await initiatePayment(body.orderId, body.amount, body.currency);

  res.status(201).json({
    message: 'Payment initiated successfully. Payment event queued for processing.',
    orderId: body.orderId,
  });
});
