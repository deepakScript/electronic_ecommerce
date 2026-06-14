// src/shared/events/base-event.ts

export interface BaseEvent<T> {
  eventId: string;
  eventType: string;
  version: number;
  occurredAt: string;
  data: T;
}