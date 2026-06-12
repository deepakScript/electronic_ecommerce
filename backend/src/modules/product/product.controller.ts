// src/modules/product/product.controller.ts
import type { Request, Response } from 'express';
import * as productService from './product.service.js';
import { createProductSchema, updateProductSchema } from '@/validation/product.validation.js';
import type { CreateProductDTO } from './product.interface.js';

export async function getProducts(req: Request, res: Response) {
  const data = await productService.getProducts(req.query);
  res.json(data);
}

export async function getProductById(req: Request, res: Response) {
  const id = req.params.id as string;
  const data = await productService.getProductById(id);
  res.json(data);
}

export async function createProduct(req: Request, res: Response) {
  const body = createProductSchema.parse(req.body);
  const data = await productService.createProduct(body as CreateProductDTO);
  res.status(201).json(data);
}

export async function updateProduct(req: Request, res: Response) {
  const body = updateProductSchema.parse(req.body);
  const data = await productService.updateProduct(req.params.id as string, body as Partial<CreateProductDTO>);
  res.json(data);
}

export async function deleteProduct(req: Request, res: Response) {
  await productService.deleteProduct(req.params.id as string);
  res.json({ message: 'Deleted successfully' });
}
