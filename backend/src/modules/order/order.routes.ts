import { Router } from 'express';
import { createOrder } from './order.controller.js';
import { authMiddleware } from '../../middlewares/auth.js';

const router = Router();

router.post('/', authMiddleware, createOrder);

export default router;
