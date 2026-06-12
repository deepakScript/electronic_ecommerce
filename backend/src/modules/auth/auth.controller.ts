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

  const result = await AuthService.login(email, password);
  res.cookie('refreshToken', result.refreshToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'development',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

  res.json({
    user: result.user,
    accessToken: result.accessToken,
  });
};

export const refresh = async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      message: 'No refresh token found',
    });
  }

  const result = await AuthService.refresh(refreshToken);
  
  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'development',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({
    accessToken: result.accessToken,
  });
};

export const logout = async (req: Request, res: Response) => {
  const userId = req.user.id; // from auth middleware

  await AuthService.logout(userId);

  res.json({ message: 'Logged out' });
};
