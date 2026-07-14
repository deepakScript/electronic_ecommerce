// events/base-event.ts

export interface DomainEvent<T = unknown> {
  eventId: string;

  eventType: string;

  aggregateId: string;

  aggregateType: string;

  version: number;

  timestamp: string;

  correlationId: string;

  payload: T;
}