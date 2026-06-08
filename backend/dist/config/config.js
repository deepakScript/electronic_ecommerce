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
        jwtSecret: env.JWT_SECRET,
    },
    log: {
        dir: env.LOG_DIR,
    },
};
//# sourceMappingURL=config.js.map