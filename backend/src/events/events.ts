export const Events = {
  // Order events
  ORDER_CREATED: "order.created",
  ORDER_CONFIRMED: "order.confirmed",
  ORDER_CANCELLED: "order.cancelled",
  ORDER_COMPLETED: "order.completed",

  // Payment events
  PAYMENT_CREATED: "payment.created",
  PAYMENT_COMPLETED: "payment.completed",
  PAYMENT_FAILED: "payment.failed",
  PAYMENT_REFUNDED: "payment.refunded",

  // Inventory events
  INVENTORY_RESERVED: "inventory.reserved",
  INVENTORY_RELEASED: "inventory.released",
  INVENTORY_ADJUSTED: "inventory.adjusted",

  // Shipment events
  SHIPMENT_CREATED: "shipment.created",
  SHIPMENT_DISPATCHED: "shipment.dispatched",
  SHIPMENT_DELIVERED: "shipment.delivered",
  SHIPMENT_FAILED: "shipment.failed",
} as const;