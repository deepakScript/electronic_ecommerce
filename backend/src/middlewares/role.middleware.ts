import type { Request, Response, NextFunction } from 'express';

// role.middleware.ts
export function authorize(role: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
}
