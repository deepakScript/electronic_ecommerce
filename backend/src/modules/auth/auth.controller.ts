// auth.controller.ts
import type { Request, Response } from 'express';

import { AuthService } from '@/modules/auth/auth.service.js';
import { registerSchema, loginSchema } from '@/validation/user.validation.js';

export const register = async (req: Request, res: Response) => {
  registerSchema.parse(req.body);
  const { name, email, password } = req.body;

  const tokens = await AuthService.register(name, email, password);

  res.json(tokens);
};

export const login = async (req: Request, res: Response) => {
  loginSchema.parse(req.body);
  const { email, password } = req.body;

  const tokens = await AuthService.login(email, password);

  res.json(tokens);
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  const result = await AuthService.refresh(refreshToken);

  res.json(result);
};

export const logout = async (req: Request, res: Response) => {
  const userId = req.user.id; // from auth middleware

  await AuthService.logout(userId);

  res.json({ message: 'Logged out' });
};
