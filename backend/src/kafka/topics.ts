export const TOPICS = {
  ORDER_CREATED: "order.created",
  ORDER_DLQ: "order.created.dlq",

  PAYMENT_SUCCESS: "payment.success",
  PAYMENT_FAILED: "payment.failed",

  INVENTORY_RESERVED: "inventory.reserved",
  INVENTORY_FAILED: "inventory.failed",

  ORDER_COMPLETED: "order.completed",
  ORDER_CANCELLED: "order.cancelled",

  EMAIL_SEND: "email.send",

  DLQ: "dead-letter-topic",
  PRODUCT_UPDATED: "product-updated"
} as const;

export type KafkaTopic =
  (typeof TOPICS)[keyof typeof TOPICS];