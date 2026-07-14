import { Router } from 'express';
import { createPayment } from './payment.controller.js';
import { authMiddleware } from '../../middlewares/auth.js';

const router = Router();

/**
 * POST /api/v1/payments
 * Initiate a payment for a specific order (must be in 'processing' status).
 */
router.post('/', authMiddleware, createPayment);

export default router;
