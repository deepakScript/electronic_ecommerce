import { Server } from 'node:http';
import type { Express } from 'express';

import { logger } from '@/utils/logger.js';
import { pool } from '@/config/dbconnection.js';
import { initRedis } from '@/config/redis.js';
import { connectProducer, disconnectProducer } from '@/kafka/producer.js';
import { outboxRelay } from '@/outbox/outbox.relay.js';
import { connectInventoryConsumer, disconnectInventoryConsumer } from '@/modules/inventory/inventory.consumer.js';
import { connectPaymentConsumer, disconnectPaymentConsumer } from '@/modules/payment/payment.consumer.js';

let serverInstance: Server | null = null;
let isShuttingDown = false;

/**
 * Starts the express server after checking database connection
 */
export const startServer = async (app: Express, port: number | string): Promise<Server> => {
  try {
    logger.info('Connecting to database...');
    const client = await pool.connect();
    logger.info('Database connected successfully');
    client.release();
    //init redis
    await initRedis();
    await connectProducer();
    outboxRelay.start();
    await connectInventoryConsumer();
    await connectPaymentConsumer();

    serverInstance = app.listen(port, () => {
      logger.info(`Server running at http://localhost:${port}`);
    });

    return serverInstance;
  } catch (err) {
    logger.error('Database connection failed:', err);
    process.exit(1);
  }
};

type ShutdownHandler = () => Promise<void>;

/**
 * Gracefully shuts down the server and database connections
 */
export const gracefulShutdown = async (signal: string, handlers: ShutdownHandler[] = []) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info(`\nReceived ${signal}. Shutting down gracefully...`);

  const forceTimeout = setTimeout(() => {
    logger.error('Force shutdown after 10s');
    process.exit(1);
  }, 10000);

  try {
    if (serverInstance) {
      await new Promise<void>((resolve, reject) => {
        serverInstance!.close((err) => {
          if (err) return reject(err);
          logger.info('HTTP server closed');
          resolve();
        });
      });
    }

    outboxRelay.stop();

    await Promise.all(handlers.map((handler) => handler()));
    logger.info('All shutdown handlers executed');

    await disconnectPaymentConsumer();
    await disconnectInventoryConsumer();
    await disconnectProducer();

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

/**
 * Sets up listeners for process signals and uncaught errors
 */
export const setupShutdownHandlers = (handlers: ShutdownHandler[] = []) => {
  process.on('SIGINT', () => gracefulShutdown('SIGINT', handlers));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM', handlers));

  process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', err);
    gracefulShutdown('uncaughtException', handlers);
  });

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', reason);
    gracefulShutdown('unhandledRejection', handlers);
  });
};
