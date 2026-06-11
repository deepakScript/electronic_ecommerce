import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    orderData: z.object({
      userId: z.number(),
      totalPrice: z.number(),
    }),
    items: z.array(
      z.object({
        productId: z.number(),
        quantity: z.number(),
        price: z.number(),
      })
    ),
  }),
});
