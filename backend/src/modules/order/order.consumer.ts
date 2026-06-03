import { kafka } from '../../kafka/kafka';
import { handleOrder } from './order.service';

const consumer = kafka.consumer({ groupId: 'order-service-group' });

export const connectConsumer = async (topic: string) => {
  await consumer.connect();
  await consumer.subscribe({ topic, fromBeginning: true });
  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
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
