import { app } from '@/app.js';
import { config } from '@/config/config.js';
import { setupShutdownHandlers, startServer } from '@/utils/serverUtils.js';


const PORT = config.app.port;

setupShutdownHandlers();

await startServer(app, PORT);

