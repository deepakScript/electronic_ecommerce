export interface DlqEvent {
  originalTopic: string;
  originalKey: string;
  eventType: string;
  payload: unknown;
  error: string;
  failedAt: string;
}