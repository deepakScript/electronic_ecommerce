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
import { asyncHandler } from '@/helpers/asyncHandler.js';

const router = Router();

router.get('/', authMiddleware, authorize('admin'), asyncHandler(getAllUsers));

router.get('/:id', authMiddleware, asyncHandler(getUserById));

router.put('/:id', authMiddleware, asyncHandler(updateUser));

router.delete('/:id', authMiddleware, authorize('admin'), asyncHandler(deleteUser));

export default router;
