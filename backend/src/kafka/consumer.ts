import type {
  EachMessagePayload,
  Consumer,
} from 'kafkajs';

import { kafka } from './client.js';

export interface KafkaConsumerHandler {
  topic: string;

  groupId: string;

  handle(
    payload: EachMessagePayload
  ): Promise<void>;
}

export async function createConsumer(groupId: string): Promise<Consumer> {
  const consumer = kafka.consumer({ groupId });

  await consumer.connect();

  return consumer;
}