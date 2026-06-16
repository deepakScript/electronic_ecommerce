import type { Producer } from "kafkajs";

import {kafka} from "@/kafka/kafka.js";
import { logger } from "@/utils/logger.js";

class KafkaProducer {
  private producer: Producer;

  constructor() {
    this.producer = kafka.producer({
      idempotent: true,
      maxInFlightRequests: 5,
      allowAutoTopicCreation: false,
    });
  }

  async connect(): Promise<void> {
    await this.producer.connect();

    logger.info("Kafka producer connected");
  }

  async disconnect(): Promise<void> {
    await this.producer.disconnect();

    logger.info("Kafka producer disconnected");
  }

  async publish<T>(
    topic: string,
    key: string,
    event: T
  ): Promise<void> {
    await this.producer.send({
      topic,

      messages: [
        {
          key,
          value: JSON.stringify(event),
        },
      ],
    });

    logger.info("Event published", {
      topic,
      key,
    });
  }
}

export const kafkaProducer =
  new KafkaProducer();