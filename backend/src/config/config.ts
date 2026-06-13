import { env } from './env.js';

/**
 * App configuration (used everywhere in the app)
 * NEVER use process.env directly in business logic
 */
export const config = {
  app: {
    env: env.NODE_ENV,
    port: env.PORT,
    frontendUrl: env.FRONTEND_URL,
  },

  db: {
    postgresUrl: env.DATABASE_URL,
  },

  auth: {
    jwt: {
      accessSecret: env.JWT_ACCESS_SECRET,
      refreshSecret: env.JWT_REFRESH_SECRET,
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
      accessExpiration: env.JWT_ACCESS_EXPIRATION,
      refreshExpiration: env.JWT_REFRESH_EXPIRATION,
    },
  },
  redis: {
    URL: env.REDIS_URL,
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
    db: env.REDIS_DB,
  },
  kafka: {
    brokerUrl: env.KAFKA_BROKER_URL,
    clientId: env.KAFKA_CLIENT_ID,
    username: env.KAFKA_USERNAME,
    password: env.KAFKA_PASSWORD,
    saslEnabled: env.KAFKA_SASL_ENABLED,
    groupId: env.KAFKA_GROUP_ID
  },

  log: {
    dir: env.LOG_DIR,
  },
} as const;
