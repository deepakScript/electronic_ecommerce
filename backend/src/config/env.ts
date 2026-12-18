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
  JWT_ACCESS_SECRET: z.string().min(1, 'JWT_ACCESS_SECRET is required'),
  JWT_REFRESH_SECRET: z.string().min(1, 'JWT_REFRESH_SECRET is required'),
  JWT_ISSUER: z.string().default('my-app'),
  JWT_AUDIENCE: z.string().default('my-app-users'),
  JWT_ACCESS_EXPIRATION: z.string().default('15m'),
  JWT_REFRESH_EXPIRATION: z.string().default('7d'),

  REDIS_HOST: z.string().default('redis-local'),
  REDIS_PORT: z.coerce.number().default(6379),
  REDIS_PASSWORD: z.string().default(''),
  REDIS_DB: z.coerce.number().default(0),
  REDIS_URL: z.string().default('redis://redis-local:6379'),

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
//hello world

export const env = parsedEnv.data;
