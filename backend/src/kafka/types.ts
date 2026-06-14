export interface EventEnvelope<T> {
  eventId: string;
  correlationId: string;

  eventType: string;
  eventVersion: string;

  occurredAt: string;

  payload: T;
}