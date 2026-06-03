import { Kafka, logLevel, type KafkaConfig } from "kafkajs";
import {config} from "@/config/config.js";



export const kafka = new Kafka({
  clientId: config.kafka.clientId,

  brokers: (
    config.kafka.brokerUrl ??
    "localhost:9091,localhost:9092,localhost:9093"
  ).split(","),

  ssl: process.env.KAFKA_SSL === "true",

  sasl: config.kafka.username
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