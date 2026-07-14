import { logger } from '../utils/logger.js';
import { Topics } from '../kafka/topics.js';
import { connectProducer } from '../kafka/producer.js';
import {
  getUnprocessedOutboxEvents,
  markOutboxEventProcessed,
} from './outbox.repository.js';

// ---------------------------------------------------------------------------
// Topic resolution — maps event type prefix → Kafka topic
// ---------------------------------------------------------------------------
const EVENT_PREFIX_TO_TOPIC: Array<[string, string]> = [
  ['order.',    Topics.ORDERS],
  ['payment.',  Topics.PAYMENTS],
  ['inventory.', Topics.INVENTORY],
  ['shipment.', Topics.SHIPMENTS],
];

function resolveKafkaTopic(eventType: string): string {
  for (const [prefix, topic] of EVENT_PREFIX_TO_TOPIC) {
    if (eventType.startsWith(prefix)) return topic;
  }
  logger.warn(`[OutboxRelay] No topic mapping for eventType "${eventType}", routing to DLQ`);
  return Topics.EVENTS_DLQ;
}

// ---------------------------------------------------------------------------
// OutboxRelay class
// ---------------------------------------------------------------------------
class OutboxRelay {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private processing = false;
  private readonly intervalMs: number;
  private readonly batchSize: number;

  constructor(intervalMs = 5_000, batchSize = 50) {
    this.intervalMs = intervalMs;
    this.batchSize = batchSize;
  }

  /**
   * Start the polling loop and run once immediately.
   */
  start(): void {
    if (this.intervalId) return;
    logger.info(`[OutboxRelay] Started — polling every ${this.intervalMs}ms`);
    // Run once immediately so events are published without waiting the full interval
    void this.processOutbox();
    this.intervalId = setInterval(() => void this.processOutbox(), this.intervalMs);
  }

  /**
   * Stop the polling loop gracefully.
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      logger.info('[OutboxRelay] Stopped');
    }
  }

  // ---------------------------------------------------------------------------
  // Core: fetch → publish → mark processed
  // ---------------------------------------------------------------------------
  private async processOutbox(): Promise<void> {
    // Prevent overlapping runs if a cycle takes longer than the interval
    if (this.processing) return;
    this.processing = true;

    try {
      const events = await getUnprocessedOutboxEvents(this.batchSize);

      if (events.length === 0) return;

      logger.info(`[OutboxRelay] Processing ${events.length} outbox event(s)`);

      for (const event of events) {
        await this.publishEvent(event);
      }
    } catch (err) {
      logger.error('[OutboxRelay] Unexpected error during outbox processing', { error: err });
    } finally {
      this.processing = false;
    }
  }

  private async publishEvent(event: {
    id: string;
    aggregateId: string;
    eventType: string;
    payload: unknown;
  }): Promise<void> {
    try {
      const topic = resolveKafkaTopic(event.eventType);
      const producer = await connectProducer();

      await producer.send({
        topic,
        messages: [
          {
            key: event.aggregateId,
            value: JSON.stringify(event.payload),
          },
        ],
      });

      await markOutboxEventProcessed(event.id);

      logger.info(
        `[OutboxRelay] Event "${event.eventType}" (id=${event.id}) published to "${topic}"`,
      );
    } catch (err) {
      // Do NOT mark as processed — will be retried on the next cycle
      logger.error(
        `[OutboxRelay] Failed to publish event "${event.eventType}" (id=${event.id}). Will retry.`,
        { error: err },
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Singleton export
// ---------------------------------------------------------------------------
export const outboxRelay = new OutboxRelay();
