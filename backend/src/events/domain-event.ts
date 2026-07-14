export interface DomainEvent<T> {
  eventType: string;
  timestamp: string;
  payload: T;
}