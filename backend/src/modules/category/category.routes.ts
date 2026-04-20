// category.route.ts
import { Router } from 'express';
import { CategoryController } from './category.controller.js';
import { authMiddleware } from '@/middlewares/auth.js';
import { authorize } from '@/middlewares/role.middleware.js';

const router = Router();

router.get('/', CategoryController.getAll);

router.post('/', authMiddleware, authorize('admin'), CategoryController.create);

router.put('/:id', authMiddleware, authorize('admin'), CategoryController.update);

router.delete('/:id', authMiddleware, authorize('admin'), CategoryController.delete);

export default router;
