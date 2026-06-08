import { z } from 'zod';
export const addToCartSchema = z.object({
    userId: z.number(),
    productId: z.number(),
    quantity: z.number().min(1),
});
//# sourceMappingURL=cart.validation.js.map