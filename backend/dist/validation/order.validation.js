import { z } from 'zod';
export const createOrderSchema = z.object({
    userId: z.number(),
    totalPrice: z.number().positive(),
    status: z.enum(['pending', 'shipped', 'delivered']).optional(),
});
//# sourceMappingURL=order.validation.js.map