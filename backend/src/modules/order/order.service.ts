import {
  createOrderInDB,
  createOrderItemsInDB,
  getOrderById,
  updateOrderStatusInDB,
} from './order.repository';
import type { OrderItemInsert } from './order.repository';
import { CustomError } from '../../utils/CustomError';
import { randomUUID } from 'crypto';
import { TOPICS } from '../../kafka/topics';
import { sendOrderMessage } from './order.producer';
import type { OrderCreatedEvent } from '../../events/order/order-created.event';
import type { OrderCompletedEvent } from '../../events/order/order-completed.event';

type CreateOrderData = {
  userId: number;
  totalPrice: number;
};

type CreateOrderItemInput = Omit<OrderItemInsert, 'orderId'>;

export const createOrder = async (
  orderData: CreateOrderData,
  items: CreateOrderItemInput[],
) => {
  const order = {
    userId: orderData.userId,
    totalPrice: orderData.totalPrice,
    status: 'pending',
  } as const;

  const newOrder = await createOrderInDB(order);
  if (!newOrder) {
    throw new CustomError('Order creation failed', 500);
  }

  const orderItems = items.map((item) => ({
    orderId: newOrder.id,
    productId: item.productId,
    quantity: item.quantity,
    price: item.price,
  }));

  await createOrderItemsInDB(orderItems);

  const orderCreatedEvent: OrderCreatedEvent = {
    eventId: randomUUID(),
    // ensure matching literal type for eventType
    eventType: TOPICS.ORDER_CREATED as unknown as OrderCreatedEvent['eventType'],
    version: 1,
    occurredAt: new Date().toISOString(),
    data: {
      orderId: String(newOrder.id),
      customerId: String(orderData.userId),
      items: orderItems.map((item) => ({
        productId: String(item.productId),
        quantity: item.quantity,
        price: item.price,
      })),
      totalAmount: newOrder.totalPrice,
      currency: 'USD',
    },
  };

  await sendOrderMessage(TOPICS.ORDER_CREATED, String(newOrder.id), orderCreatedEvent);

  return newOrder;
};

export const handleOrderEvent = async (topic: string, message: unknown) => {
  if (!message || typeof message !== 'object') {
    console.warn(`Skipping invalid order event on ${topic}`);
    return;
  }

  if (topic === TOPICS.ORDER_CREATED) {
    const orderEvent = message as Partial<OrderCreatedEvent>;
    console.log('Handling order created event:', orderEvent.data);
    return;
  }

  if (topic === TOPICS.ORDER_COMPLETED) {
    const orderEvent = message as Partial<OrderCompletedEvent>;
    const orderId = Number(orderEvent.data?.orderId);

    if (!Number.isFinite(orderId)) {
      console.warn('Skipping completed order event without a valid orderId');
      return;
    }

    const currentOrder = await getOrderById(orderId);

    if (!currentOrder) {
      throw new CustomError(`Order ${orderId} not found`, 404);
    }

    await updateOrderStatusInDB(orderId, 'delivered');
    console.log('Order completed event handled:', orderId);
  }
};

export const completeOrder = async (orderId: number) => {
  const order = await updateOrderStatusInDB(orderId, 'delivered');
  if (!order) {
    throw new CustomError('Order not found', 404);
  }

  const deliveredAt = new Date().toISOString();

  const orderCompletedEvent: OrderCompletedEvent = {
    eventId: randomUUID(),
    // ensure matching literal type for eventType
    eventType: TOPICS.ORDER_COMPLETED as unknown as OrderCompletedEvent['eventType'],
    version: 1,
    occurredAt: deliveredAt,
    data: {
      orderId: String(orderId),
      deliveredAt,
    },
  };

  await sendOrderMessage(TOPICS.ORDER_COMPLETED, String(orderId), orderCompletedEvent);

  return order;
};
