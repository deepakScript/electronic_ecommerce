import { app } from '@/app.js';
import { config } from '@/config/config.js';
import { ApiError } from './core/ApiError.js';
import type { Request, Response } from 'express';
import { ErrorType } from './core/ApiError.js';
import { logger } from './core/logger.js';
import { InternalServerError } from './core/CustomError.js';
import { pool } from '@/config/dbconnection.js';

const PORT = config.app.port;

let server: any;

const startServer = async () => {
  try {
    // Check Database connection before starting

    logger.info('Connecting to database...');
    const client = await pool.connect();
    logger.info('Database connected successfully');

    client.release(); // Important!

    server = app.listen(PORT, () => {
      logger.info(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    logger.error('Database connection failed:', err);
    process.exit(1);
  }


};

startServer();

// Track shutdown state
let isShuttingDown = false;

// Graceful shutdown
const shutdown = async (signal: string) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info(`\nReceived ${signal}. Shutting down gracefully...`);


  // Force shutdown after timeout (VERY IMPORTANT)

  const forceTimeout = setTimeout(() => {
    logger.error('Force shutdown after 10s');
    process.exit(1);
  }, 10000);


  try {
    // 1. Stop accepting new requests
    await new Promise<void>((resolve, reject) => {
      server.close((err: any) => {
        if (err) return reject(err);
        logger.info('HTTP server closed');
        resolve();
      });
    });
    await pool.end();
    logger.info('Database connections closed');

    clearTimeout(forceTimeout);

    logger.info('Cleanup completed. Exiting...');
    process.exit(0);
  } catch (err) {
    logger.error('Error during shutdown:', err);
    clearTimeout(forceTimeout);
    process.exit(1);
  }
};

//error handler
app.use((err: Error, req: Request, res: Response) => {
  if (err instanceof ApiError) {
    ApiError.handle(err, res);

    if (err.type === ErrorType.INTERNAL_SERVER_ERROR) {
      logger.error(`500- ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
    } else logger.error(`500 - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
    logger.error(err.stack || '');

    if (config.app.env === 'development') {
      return res.status(500).send({
        message: err.message,
        stack: err.stack,
      });
    }
    ApiError.handle(new InternalServerError(), res);
  }
});

// Handle signals
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Better error handling (production style)

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  shutdown('uncaughtException');
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
  shutdown('unhandledRejection');
});

