import {
  createOrderInDB,
  createOrderItemsInDB,
  updateOrderStatusInDB,
} from './order.repository';
import type { OrderItemInsert, OrderStatus } from './order.repository';
import { sendMessage } from '../../kafka/message.producer';
import { CustomError } from '../../core/CustomError';

type CreateOrderData = {
  userId: number;
  totalPrice: number;
};

type CreateOrderItemInput = Omit<OrderItemInsert, 'orderId'>;

type OrderMessage = {
  id: number;
  userId: number;
  totalPrice: number;
  status: OrderStatus | null;
  createdAt: Date | null;
  items: OrderItemInsert[];
};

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

  await sendMessage('ORDER_CREATED', {
    ...newOrder,
    items: orderItems,
  } satisfies OrderMessage);

  return newOrder;
};

export const handleOrder = async (order: OrderMessage) => {
  // Here you can add any logic to handle the order after it's been processed
  // For example, sending a confirmation email, updating inventory, etc.
  console.log('Handling order:', order);
};

export const completeOrder = async (orderId: number) => {
  const order = await updateOrderStatusInDB(orderId, 'delivered');
  if (!order) {
    throw new CustomError('Order not found', 404);
  }

  await sendMessage('ORDER_COMPLETED', order);

  return order;
};
