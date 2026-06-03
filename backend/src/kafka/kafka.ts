import { Kafka, logLevel, type KafkaConfig } from "kafkajs";



export const kafka = new Kafka({
  clientId: "ecommerce-app",

  brokers: (
    process.env.KAFKA_BROKERS ??
    "localhost:9091,localhost:9092,localhost:9093"
  ).split(","),

  ssl: process.env.KAFKA_SSL === "true",

  sasl: process.env.KAFKA_USERNAME
    ? {
        mechanism: "scram-sha-256",
        username:
          process.env.KAFKA_USERNAME,
        password:
          process.env.KAFKA_PASSWORD!
      }
    : undefined,

  logLevel: logLevel.INFO
} as KafkaConfig);