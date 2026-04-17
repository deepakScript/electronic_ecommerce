// middleware/auth.ts
import { config } from '@/config/config.js';
import jwtUtil from '@/core/JWT.js';
import { logger } from '@/core/logger.js';
import type { Request, Response, NextFunction } from 'express';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) throw new Error('Unauthorized');

    const decoded = await jwtUtil.validate(token, config.auth.jwt.accessSecret);

    if (decoded.prm !== 'access') {
      throw new Error('Invalid token type');
    }

    req.user = {
      id: Number(decoded.sub), // Convert string sub to number
    };

    next();
  } catch (err) {
    logger.warn('Unauthorized access attempt', { error: err instanceof Error ? err.message : err });
    return res.status(401).json({ message: 'Unauthorized' });
  }
};
