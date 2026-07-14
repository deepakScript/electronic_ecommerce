import type { KafkaConfig } from 'kafkajs';
import { config } from '@/config/config.js';

const brokers = config.kafka.brokerUrl
  ?.split(',')
  .map((broker) => broker.trim())
  .filter(Boolean);

if (!brokers?.length) {
  throw new Error(
    'KAFKA_BROKER_URL is required. Example: broker1:9092,broker2:9092'
  );
}

export const kafkaConfig: KafkaConfig = {
  clientId: config.kafka.clientId,

  brokers,

  ssl: config.kafka.saslEnabled
    ? {
        rejectUnauthorized: true,
      }
    : false,

  ...(config.kafka.username
    ? {
        sasl: {
          mechanism: 'scram-sha-512' as const,
          username: config.kafka.username,
          password: config.kafka.password,
        },
      }
    : {}),

  retry: {
    initialRetryTime: 300,
    retries: 10,
    maxRetryTime: 30000,
  },

  connectionTimeout: 10000,

  requestTimeout: 30000,
};