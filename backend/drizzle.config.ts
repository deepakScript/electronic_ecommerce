import dotenv from 'dotenv';
dotenv.config();
import type { Config } from 'drizzle-kit';
const url = process.env.DATABASE_URL || '';

export default {
  schema: './src/schema/*.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: url,
  },
} satisfies Config;
