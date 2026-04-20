// user.routes.ts
import { Router } from 'express';
import { authMiddleware } from '@/middlewares/auth.js';
import { authorize } from '@/middlewares/role.middleware.js';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '@/modules/user/user.controller.js';

const router = Router();

router.get('/', authMiddleware, authorize('admin'), getAllUsers);

router.get('/:id', authMiddleware, getUserById);

router.put('/:id', authMiddleware, updateUser);

router.delete('/:id', authMiddleware, authorize('admin'), deleteUser);

export default router;
