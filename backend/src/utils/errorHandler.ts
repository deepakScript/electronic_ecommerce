import type { Request, Response, NextFunction } from 'express';
import { ApiError, ErrorType } from '@/core/ApiError.js';
import { logger } from '@/core/logger.js';
import { config } from '@/config/config.js';
import { InternalServerError } from '@/core/CustomError.js';
import { ZodError } from 'zod';

export const globalErrorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // If it's an ApiError, use its handle method
  if (err instanceof ApiError) {
    ApiError.handle(err, res);

    if (err.type === ErrorType.INTERNAL_SERVER_ERROR) {
      logger.error(
        `500 - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`
      );
    } else {
      logger.error(
        `${err.statusCode} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`
      );
    }
    
    if (err.stack) logger.error(err.stack);
    return;
  }

  // Handle Zod Validation Errors
  if (err instanceof ZodError) {
    logger.error(`400 - Validation Error - ${req.originalUrl} - ${req.method} - ${req.ip}`);
    return res.status(400).json({
      type: 'ValidationError',
      message: 'Validation failed',
      errors: err.issues,
    });
  }

  // Handle all other errors as Internal Server Errors
  logger.error(`Unhandled Error: ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  if (err.stack) logger.error(err.stack);

  if (config.app.env === 'development') {
    return res.status(500).json({
      message: err.message,
      stack: err.stack,
    });
  }

  // In production, send a generic Internal Server Error
  ApiError.handle(new InternalServerError(), res);
};
