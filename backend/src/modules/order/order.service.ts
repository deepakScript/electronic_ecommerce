import { createOrderInDB, createOrderItemsInDB } from './order.repository';
import { sendOrderMessage } from './order.producer';
import { CustomError } from '../../core/CustomError';

export const createOrder = async (orderData: any, items: any[]) => {
  const order = {
    userId: orderData.userId,
    totalPrice: orderData.totalPrice,
    status: 'pending',
  };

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

  await sendOrderMessage('order-topic', { ...newOrder, items: orderItems });

  return newOrder;
};

export const handleOrder = async (order: any) => {
  // Here you can add any logic to handle the order after it's been processed
  // For example, sending a confirmation email, updating inventory, etc.
  console.log('Handling order:', order);
};
