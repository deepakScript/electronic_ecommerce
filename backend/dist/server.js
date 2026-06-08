import { app } from '@/app.js';
import { config } from '@/config/config.js';
const PORT = config.app.port;
const server = app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});
// Track shutdown state
let isShuttingDown = false;
// Graceful shutdown
const shutdown = async (signal) => {
    if (isShuttingDown)
        return;
    isShuttingDown = true;
    console.log(`\n📡 Received ${signal}. Shutting down gracefully...`);
    // ⏱️ Force shutdown after timeout (VERY IMPORTANT)
    const forceTimeout = setTimeout(() => {
        console.error('Force shutdown after 10s');
        process.exit(1);
    }, 10000);
    try {
        // 1. Stop accepting new requests
        await new Promise((resolve, reject) => {
            server.close((err) => {
                if (err)
                    return reject(err);
                console.log('HTTP server closed');
                resolve();
            });
        });
        // 2. Close DB connections
        // 👉 MongoDB (if using mongoose)
        /*
        import mongoose from "mongoose";
        await mongoose.connection.close();
        */
        // 👉 Postgres / Drizzle (if using pg pool)
        /*
        await pool.end();
        */
        console.log(' Database connections closed');
        clearTimeout(forceTimeout);
        console.log('Cleanup completed. Exiting...');
        process.exit(0);
    }
    catch (err) {
        console.error('Error during shutdown:', err);
        clearTimeout(forceTimeout);
        process.exit(1);
    }
};
// Handle signals
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
// 🔥 Better error handling (production style)
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    shutdown('uncaughtException');
});
process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection:', reason);
    shutdown('unhandledRejection');
});
//# sourceMappingURL=server.js.map