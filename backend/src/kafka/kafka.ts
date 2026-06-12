import { Kafka, logLevel, type KafkaConfig } from "kafkajs";
import {config} from "@/config/config.js";



export const kafka = new Kafka({
  clientId: config.kafka.clientId,

  brokers: (
    config.kafka.brokerUrl
  )
    .split(",")
    .map((broker) => broker.trim())
    .filter(Boolean),

  ssl: process.env.KAFKA_SSL === "true",

  sasl: config.kafka.saslEnabled && config.kafka.username && config.kafka.password
    ? {
        mechanism: "scram-sha-256",
        username:
          config.kafka.username,
        password:
          config.kafka.password
      }
    : undefined,

  logLevel: logLevel.INFO
} as KafkaConfig);