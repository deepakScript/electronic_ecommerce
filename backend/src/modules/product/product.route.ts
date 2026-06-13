// src/modules/product/product.routes.ts
import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from './product.controller.js';
import { authMiddleware } from '@/middlewares/auth.js';
import { authorize } from '@/middlewares/role.middleware.js';

const router = Router();

router.get('/',authMiddleware, getProducts);
router.get('/:id',authMiddleware, getProductById);

router.post('/', authMiddleware, authorize('admin'), createProduct);
router.put('/:id', authMiddleware, authorize('admin'), updateProduct);
router.delete('/:id', authMiddleware, authorize('admin'), deleteProduct);

export default router;
