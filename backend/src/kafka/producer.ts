import { kafka } from "./kafka.js";

export const producer = kafka.producer({

  idempotent: true,

  maxInFlightRequests: 1,

  allowAutoTopicCreation: false,

  retry: {
    retries: 10
  }
});