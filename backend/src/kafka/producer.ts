import { kafka } from './client.js';

export const producer = kafka.producer({
  idempotent: true,

  maxInFlightRequests: 5,

  transactionTimeout: 60000,

  allowAutoTopicCreation: false,
});

let connected = false;

export async function connectProducer() {
  if (connected) {
    return producer;
  }

  await producer.connect();

  connected = true;

  return producer;
}

export async function disconnectProducer() {
  if (!connected) {
    return;
  }

  await producer.disconnect();

  connected = false;
}
