import { z } from 'zod';

export const createOrderSchema = z.object({
  totalPrice: z
    .number({ error: 'Total price must be a number' })
    .positive('Total price must be positive'),

  items: z
    .array(
      z.object({
        productId: z
          .number({ error: 'Product ID must be a number' })
          .int()
          .positive('Product ID must be a positive integer'),

        quantity: z
          .number({ error: 'Quantity must be a number' })
          .int()
          .min(1, 'Quantity must be at least 1'),

        price: z
          .number({ error: 'Price must be a number' })
          .positive('Price must be positive'),
      })
    )
    .nonempty('At least one item is required in the order'),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
