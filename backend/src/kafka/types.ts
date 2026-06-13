export interface BaseEvent<T> {
  eventId: string;
  eventType: string;
  version: string;
  timestamp: string;
  correlationId: string;
  payload: T;
}