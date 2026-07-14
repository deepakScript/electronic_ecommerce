import { Router } from 'express';
import { reserveInventory } from './inventory.controller.js';
import { authMiddleware } from '../../middlewares/auth.js';

const router = Router();

/**
 * POST /api/v1/inventory/reserve
 * Reserve (deduct) stock for a specific order.
 * Requires authentication; in production add admin/service-level authorization.
 */
router.post('/reserve', authMiddleware, reserveInventory);

export default router;
