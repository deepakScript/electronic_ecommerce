import { createConsumer } from '../../kafka/consumer';
import { TOPICS } from '../../kafka/topics';
import { handleOrderEvent } from './order.service';

let consumer: Awaited<ReturnType<typeof createConsumer>> | null = null;

export const connectConsumer = async () => {
  consumer = await createConsumer('order-service-group');
  await consumer.subscribe({
    topics: [TOPICS.ORDER_CREATED, TOPICS.ORDER_COMPLETED],
    fromBeginning: true,
  });
  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      if (message.value) {
        const orderEvent = JSON.parse(message.value.toString());
        await handleOrderEvent(topic, orderEvent);
      }
    },
  });
};

export const disconnectConsumer = async () => {
  if (!consumer) {
    return;
  }

  await consumer.disconnect();
  consumer = null;
};
