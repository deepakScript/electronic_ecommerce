import { kafka } from '../../kafka/kafka';

const producer = kafka.producer();

export const connectProducer = async () => {
  await producer.connect();
};

export const disconnectProducer = async () => {
  await producer.disconnect();
};

export const sendOrderMessage = async (topic: string, message: any) => {
  try {
    await producer.send({
      topic,
      messages: [{ value: JSON.stringify(message) }],
    });
  } catch (error) {
    console.error(`Error sending message to topic ${topic}:`, error);
  }
};
