import { kafka } from "./kafka.js";

export async function createConsumer(
  groupId: string
) {
  const consumer =
    kafka.consumer({
      groupId
    });

  await consumer.connect();

  return consumer;
}