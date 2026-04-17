import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { config } from '@/config/config.js';
import 'dotenv/config';

if (!config.db.postgresUrl) {
  throw new Error('DATABASE_URL is not defined');
}

const sql = neon(config.db.postgresUrl);

export const db = drizzle(sql);
