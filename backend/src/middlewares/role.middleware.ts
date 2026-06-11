// role.middleware.ts
import type { Request, Response, NextFunction } from 'express';

export function authorize(requiredRole: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    
    // If authMiddleware didn't run first, req.user will be undefined
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized: Missing session context' });
    }

    // Check if the role embedded in their JWT matches the required route role
    if (req.user.role !== requiredRole) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Valid admin! Proceed to the controller logic.
    next();
  };
}