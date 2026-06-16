// src/modules/product/product.service.ts
import { redisService } from '@/helpers/redis.service.js';
import { redis } from '@/config/redis.js';
import { productKeys } from './product.keys.js';
import * as repo from './product.repository.js';
import { logger } from '@/utils/logger.js';
import type { CreateProductDTO, ProductEntity } from './product.interface.js';

const TTL_LIST = 60;
const TTL_DETAIL = 300;


// GET /products
export async function getProducts(query: any) {
  const key = productKeys.list(query);
  // 1. Try cache
  const cached = await redisService.getJSON(key);
  if (cached) {
    logger.info('⚡ Cache HIT');
    return cached;
  }

  logger.info('⚡ Cache MISS');
  // 2. Fetch from DB
  const products = await repo.findAll(query);

  // 3. Store in cache
  await redisService.setJSON(key, products, TTL_LIST);

  return products;
}

// GET /products/:id
export async function getProductById(id: string) {
  const key = productKeys.detail(id);

  const cached = await redisService.getJSON(key);
  if (cached) return cached;

  const product = await repo.findById(id);

  if (product) {
    await redisService.setJSON(key, product, TTL_DETAIL);
  }

  return product;
}

// 🔥 Invalidate cache
async function invalidateProductCache(id?: string) {
  const keys = await redis.keys('products:*');
  if (keys.length) await redis.del(keys);

  if (id) await redis.del(productKeys.detail(id));
}

// POST
export async function createProduct(data: CreateProductDTO) {
  const product = await repo.create(data as ProductEntity);
  await invalidateProductCache();
  return product;
}

// PUT
export async function updateProduct(id: string, data: Partial<CreateProductDTO>) {
  const updated = await repo.update(id, data as Partial<ProductEntity>);
  await invalidateProductCache(id);
  return updated;
}

// DELETE
export async function deleteProduct(id: string) {
  await repo.remove(id);
  await invalidateProductCache(id);
}
