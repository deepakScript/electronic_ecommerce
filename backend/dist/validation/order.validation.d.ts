import { z } from 'zod';
export declare const createOrderSchema: z.ZodObject<{
    userId: z.ZodNumber;
    totalPrice: z.ZodNumber;
    status: z.ZodOptional<z.ZodEnum<{
        pending: "pending";
        shipped: "shipped";
        delivered: "delivered";
    }>>;
}, z.core.$strip>;
//# sourceMappingURL=order.validation.d.ts.map