import { createConsumer } from '../../kafka/consumer.js';
import { Topics } from '../../kafka/topics.js';
import { Events } from '../../events/events.js';
import { reserveStock } from './inventory.service.js';
import { logger } from '../../utils/logger.js';

let consumer: Awaited<ReturnType<typeof createConsumer>> | null = null;

/**
 * Inventory consumer — subscribes to the `orders` topic.
 *
 * When `order.created` is received the consumer calls `reserveStock` directly,
 * running the same logic as the POST /inventory/reserve endpoint.
 * This gives a fully automatic event-driven path alongside the manual API path.
 */
export const connectInventoryConsumer = async () => {
  consumer = await createConsumer('inventory-service-group');

  await consumer.subscribe({
    topics: [Topics.ORDERS],
    fromBeginning: true,
  });

  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) return;

      try {
        const event = JSON.parse(message.value.toString());

        if (!event || typeof event !== 'object' || !event.eventType) {
          logger.warn('[InventoryConsumer] Skipping message without eventType');
          return;
        }

        if (event.eventType === Events.ORDER_CREATED) {
          const data = event.data as {
            orderId: string;
            customerId: string;
            items: { productId: string; quantity: number; price: number }[];
            totalAmount: number;
            currency: string;
          };

          const items = data.items.map((i) => ({
            productId: Number(i.productId),
            quantity: i.quantity,
            price: i.price,
          }));

          logger.info(`[InventoryConsumer] Reserving stock for order ${data.orderId}`);

          await reserveStock(
            Number(data.orderId),
            items,
            data.customerId,
            data.totalAmount,
            data.currency,
          );
        }
      } catch (err) {
        logger.error('[InventoryConsumer] Error processing message', { error: err });
        // Do not re-throw — let the consumer continue to the next message
      }
    },
  });
};

export const disconnectInventoryConsumer = async () => {
  if (!consumer) return;
  await consumer.disconnect();
  consumer = null;
};
