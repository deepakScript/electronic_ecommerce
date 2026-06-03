import { app } from '@/app.js';
import { config } from '@/config/config.js';
import { startServer, setupShutdownHandlers } from '@/utils/serverUtils.js';
import { connectProducer, disconnectProducer } from './modules/order/order.producer';
import { connectConsumer, disconnectConsumer } from './modules/order/order.consumer';
import { logger } from './core/logger';

const PORT = config.app.port;

const initializeKafka = async () => {
  try {
    await connectProducer();
    logger.info('Kafka producer connected');
    await connectConsumer('order-topic');
    logger.info('Kafka consumer connected');
  } catch (error) {
    logger.error('Failed to connect to Kafka', error);
    process.exit(1);
  }
};

// Initialize server utilities
setupShutdownHandlers([disconnectProducer, disconnectConsumer]);

// Start the server and Kafka
const start = async () => {
  await initializeKafka();
  startServer(app, PORT);
};

start();
