// src/modules/product/product.keys.ts
export const productKeys = {
  list: (q: any) =>
    `products:page:${q.page || 1}:limit:${q.limit || 10}:category:${q.category || 'all'}`,

  detail: (id: string) => `product:${id}`,
};
