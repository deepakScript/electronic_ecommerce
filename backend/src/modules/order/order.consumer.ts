import { kafka } from '../../kafka/kafka';
import { handleOrder } from './order.service';
import { TOPICS } from '../../kafka/topics';

const consumer = kafka.consumer({ groupId: 'order-service-group' });

export const connectConsumer = async () => {
  await consumer.connect();
  await consumer.subscribe({
    topics: [TOPICS.ORDER_CREATED, TOPICS.ORDER_COMPLETED],
    fromBeginning: true,
  });
  await consumer.run({
    eachMessage: async ({ message }) => {
      if (message.value) {
        const order = JSON.parse(message.value.toString());
        await handleOrder(order);
      }
    },
  });
};

export const disconnectConsumer = async () => {
  await consumer.disconnect();
};
