// middleware/auth.ts
import { config } from '@/config/config.js';
import jwtUtil from '@/utils/JWT.js';
import { logger } from '@/utils/logger.js';
import type { Request, Response, NextFunction } from 'express';
import { findById } from '@/modules/user/user.repository.js'; // Implement this function to fetch user from DB

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    // 1. Properly validate the format BEFORE splitting
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Missing or malformed Authorization header');
    }

    const token = authHeader.split(' ')[1];
    if (!token) throw new Error('Unauthorized');

    // 2. Decode and validate the token
    const decoded = await jwtUtil.validate(token, config.auth.jwt.accessSecret);

    if (decoded.prm !== 'access') {
      throw new Error('Invalid token type');
    }
    
    const userId = decoded.sub;
    console.log('Decoded user ID from token:', userId); // Debug log to verify user ID
    // Optional: Verify user still exists in DB (handles deleted users)
    const users = await findById(userId);
    const user = users?.[0];
    if (!user) {
      throw new Error('User not found');
    }
    console.log('User found in DB:', user); // Debug log to verify user retrieval

    // 3. Extract BOTH id and role from the JWT payload
    req.user = {
      id: Number(userId), // Ensure this is a number if your DB uses numeric IDs
      role: user.role, // 🌟 CRITICAL: Extract the role here!
    };
    next();
  } catch (err) {
    logger.warn('Unauthorized access attempt', { error: err instanceof Error ? err.message : err });
    return res.status(401).json({ message: 'Unauthorized' });
  }
};