import { z } from 'zod';
export declare const createProductSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    price: z.ZodNumber;
    stock: z.ZodOptional<z.ZodNumber>;
    image: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodNumber;
}, z.core.$strip>;
//# sourceMappingURL=product.validation.d.ts.map