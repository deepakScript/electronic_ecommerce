import { app } from '@/app.js';
import { config } from '@/config/config.js';
import { startServer, setupShutdownHandlers } from '@/utils/serverUtils.js';

const PORT = config.app.port;

// Initialize server utilities
setupShutdownHandlers();

// Start the server
startServer(app, PORT);
