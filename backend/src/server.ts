import { app } from '@/app.js';
import { config } from '@/config/config.js';
import { startServer } from '@/utils/serverUtils.js';


const PORT = config.app.port;


// Start the server and Kafka
const start = async () => {
  startServer(app, PORT);
};

start();
