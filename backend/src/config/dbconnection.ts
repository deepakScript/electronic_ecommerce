// src/config/db.ts
import { Pool } from 'pg';
// use the package entry for node-postgres to get proper typings
import { drizzle } from 'drizzle-orm/node-postgres';

// const isProduction = process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,

  ssl: false, // set to true if your database requires SSL (e.g., Heroku Postgres)

  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

export const db = drizzle(pool);

// optional export if needed
export { pool };
