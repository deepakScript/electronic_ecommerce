import { app } from '@/app.js';
import { config } from '@/config/config.js';
import { setupShutdownHandlers, startServer } from '@/utils/serverUtils.js';
import { connectProducer, disconnectProducer } from '@/modules/order/order.producer.js';
import { connectConsumer, disconnectConsumer } from '@/modules/order/order.consumer.js';


const PORT = config.app.port;


// Start the server and Kafka
const start = async () => {
  await connectProducer();
  await connectConsumer();

  setupShutdownHandlers([disconnectConsumer, disconnectProducer]);

  await startServer(app, PORT);
};

start();
