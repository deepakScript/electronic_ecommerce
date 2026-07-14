import { createConsumer } from '../../kafka/consumer.js';
import { Topics } from '../../kafka/topics.js';
import { Events } from '../../events/events.js';
import { initiatePayment } from './payment.service.js';
import { logger } from '../../utils/logger.js';

let consumer: Awaited<ReturnType<typeof createConsumer>> | null = null;

/**
 * Payment consumer — subscribes to the `inventory` topic.
 *
 * When `inventory.reserved` is received the consumer automatically calls
 * `initiatePayment`, providing the fully event-driven path alongside the
 * manual POST /payments endpoint.
 *
 * Uses consumer group `payment-service-group` so it receives all messages
 * independently from the order and inventory consumers.
 */
export const connectPaymentConsumer = async () => {
  consumer = await createConsumer('payment-service-group');

  await consumer.subscribe({
    topics: [Topics.INVENTORY],
    fromBeginning: true,
  });

  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) return;

      try {
        const event = JSON.parse(message.value.toString());

        if (!event || typeof event !== 'object' || !event.eventType) {
          logger.warn('[PaymentConsumer] Skipping message without eventType');
          return;
        }

        if (event.eventType === Events.INVENTORY_RESERVED) {
          const data = event.data as {
            orderId: string;
            totalAmount: number;
            currency: string;
          };

          const orderId = Number(data.orderId);
          const amount = data.totalAmount;
          const currency = data.currency ?? 'USD';

          logger.info(`[PaymentConsumer] Initiating payment for order ${orderId}`);

          await initiatePayment(orderId, amount, currency);
        }
      } catch (err) {
        logger.error('[PaymentConsumer] Error processing message', { error: err });
        // Do not re-throw — let the consumer continue to the next message
      }
    },
  });
};

export const disconnectPaymentConsumer = async () => {
  if (!consumer) return;
  await consumer.disconnect();
  consumer = null;
};
