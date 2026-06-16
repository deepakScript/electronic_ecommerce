import { kafkaProducer } from '../../kafka/producer';

export const connectProducer = async () => {
  await kafkaProducer.connect();
};

export const disconnectProducer = async () => {
  await kafkaProducer.disconnect();
};

export const sendOrderMessage = async (
  topic: string,
  key: string,
  message: unknown,
) => {
  await kafkaProducer.publish(topic, key, message);
};
