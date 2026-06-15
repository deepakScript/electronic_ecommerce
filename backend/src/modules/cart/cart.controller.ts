// cart.controller.ts
import type { Request, Response } from "express";
import { CartService } from "./cart.service.js";
import { asyncHandler } from "@/helpers/asyncHandler.js";

export const CartController = {
  getCart: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user.id;
    const data = await CartService.getCart(userId);

    res.json({ success: true, data });
  }),

  addToCart: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user.id;
    const { productId, quantity } = req.body;

    const data = await CartService.addToCart(userId, productId, quantity);
    res.status(200).json({ success: true, data });
  }),

  updateCartItem: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user.id;
    const itemId = Number(req.params.itemId);
    const { quantity } = req.body;
    console.log("Cart items:", JSON.stringify(quantity));
    console.log("User ID:", userId);

    const data = await CartService.updateItem(userId, itemId, quantity);
    res.json({ success: true, data });
  }),

  removeItem: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user.id;
    const itemId = Number(req.params.itemId);

    await CartService.removeItem(userId, itemId);
    res.status(204).json({ success: true });
  }),

  clearCart: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user.id;

    await CartService.clearCart(userId);
    res.status(204).json({ success: true });
  })
};