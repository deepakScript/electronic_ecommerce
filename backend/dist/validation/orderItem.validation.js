import { z } from 'zod';
export const createOrderItemSchema = z.object({
    orderId: z.number(),
    productId: z.number(),
    quantity: z.number().min(1),
    price: z.number().positive(),
});
//# sourceMappingURL=orderItem.validation.js.map