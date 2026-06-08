import { z } from 'zod';
export const createProductSchema = z.object({
    name: z.string().min(2),
    description: z.string().optional(),
    price: z.number().positive(),
    stock: z.number().int().nonnegative().optional(),
    image: z.string().optional(),
    categoryId: z.number().int(),
});
//# sourceMappingURL=product.validation.js.map