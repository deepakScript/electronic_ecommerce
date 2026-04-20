// src/helper/redis.service.ts
import { redis } from '@/config/redis.js';

export class RedisService {
  async setJSON(key: string, value: unknown, ttl: number = 60) {
    await redis.set(key, JSON.stringify(value), { EX: ttl });
  }

  async getJSON<T>(key: string): Promise<T | null> {
    try {
      const data = await redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null; // prevent crash
    }
  }

  async delete(key: string) {
    await redis.del(key);
  }

  async exists(key: string) {
    return (await redis.exists(key)) === 1;
  }

  // 🔥 production-safe delete (no KEYS)
  async deleteByPattern(pattern: string) {
    let cursor = '0';

    do {
      const { cursor: next, keys } = await redis.scan(cursor, {
        MATCH: pattern,
        COUNT: 100,
      });

      cursor = next;

      if (keys.length) {
        await redis.del(keys);
      }
    } while (cursor !== '0');
  }
}

export const redisService = new RedisService();
