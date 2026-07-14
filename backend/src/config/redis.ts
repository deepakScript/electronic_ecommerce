// src/config/redis.ts
import { createClient } from 'redis';
import { logger } from '@/utils/logger.js';
import { config } from '@/config/config.js';

export const redis = createClient({
  url: config.redis.URL,

  socket: {
    connectTimeout: 10000, // 10 sec timeout
    reconnectStrategy: (retries) => {
      if (retries > 5) {
        logger.error('Redis reconnect failed');
        return new Error('Retry attempts exhausted');
      }
      return Math.min(retries * 100, 3000); // exponential backoff
    },
  },

  // important in production
  disableOfflineQueue: false,
});

redis.on('connect', () => logger.info('Redis connecting...'));
redis.on('ready', () => logger.info('Redis ready'));
redis.on('error', (err) => logger.error('Redis error:', err));
redis.on('end', () => logger.warn('Redis disconnected'));

export const initRedis = async () => {
  await redis.connect();
};

export const disconnectRedis = async () => {
  if(redis.isOpen ){
               try{
                    await redis.quit();
                    logger.info("Redis connection closed");
               }catch(error){
                    logger.error("Error closing Redis connection: ", error);
               }
          }
}