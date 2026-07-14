import type { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Wrap async route handlers to catch errors
 */
export const asyncHandler = (fn: RequestHandler): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
