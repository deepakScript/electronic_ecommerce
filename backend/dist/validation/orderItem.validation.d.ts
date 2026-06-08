import { z } from 'zod';
export declare const createOrderItemSchema: z.ZodObject<{
    orderId: z.ZodNumber;
    productId: z.ZodNumber;
    quantity: z.ZodNumber;
    price: z.ZodNumber;
}, z.core.$strip>;
//# sourceMappingURL=orderItem.validation.d.ts.map