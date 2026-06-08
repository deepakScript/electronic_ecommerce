import { z } from 'zod';
export declare const createUserSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    role: z.ZodOptional<z.ZodEnum<{
        admin: "admin";
        user: "user";
    }>>;
}, z.core.$strip>;
//# sourceMappingURL=category.validation.d.ts.map