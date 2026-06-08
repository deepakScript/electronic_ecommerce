import 'dotenv/config';
import { z } from 'zod';
/**
 * ENV SCHEMA (single source of truth)
 * - validates at startup
 * - prevents runtime crashes
 */
const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
    PORT: z.coerce.number().default(3000),
    FRONTEND_URL: z.string().default('*'),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    JWT_SECRET: z.string().min(20, 'JWT_SECRET must be strong'),
    LOG_DIR: z.string().default('./logs'),
});
/**
 * Validate process.env at boot time
 * If invalid → app crashes immediately (GOOD for production)
 */
const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
    console.error('Invalid environment variables:');
    console.error(parsedEnv.error.flatten().fieldErrors);
    process.exit(1);
}
export const env = parsedEnv.data;
//# sourceMappingURL=env.js.map