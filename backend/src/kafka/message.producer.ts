import { producer } from './producer';
import { TOPICS } from './topics';

export const sendMessage = async (
  topic: keyof typeof TOPICS,
  message: unknown,
) => {
  try {
    await producer.send({
      topic: TOPICS[topic],
      messages: [{ value: JSON.stringify(message) }],
    });
  } catch (error) {
    console.error(`Error sending message to topic ${topic}:`, error);
  }
};

export const connectProducer = async () => {
  await producer.connect();
};

export const disconnectProducer = async () => {
  await producer.disconnect();
};
