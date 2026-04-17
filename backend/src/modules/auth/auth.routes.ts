import { Router } from 'express';
import { login, refresh, logout, register } from './auth.controller.js';
import { asyncHandler } from '@/helpers/asyncHandler.js';
import { authMiddleware } from '@/middlewares/auth.js';

const router = Router();
// auth.routes.ts
router.post('/login', asyncHandler(login));
router.post('/register', asyncHandler(register));
router.post('/refresh', asyncHandler(refresh));
router.post('/logout', authMiddleware, asyncHandler(logout));

export default router;

