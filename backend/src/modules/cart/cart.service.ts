// cart.service.ts
import { CartRepository } from "./cart.repository.js";
import { ApiError, ErrorType } from "@/utils/ApiError.js";

export const CartService = {
  getCart: async (userId: number) => {
    return CartRepository.findByUser(userId);
  },

  addToCart: async (userId: number, productId: number, quantity = 1) => {
    if (quantity <= 0) throw new ApiError(ErrorType.BAD_REQUEST, 400, "Invalid quantity");

    return CartRepository.upsertItem(userId, productId, quantity);
  },

  updateItem: async (userId: number, itemId: number, quantity: number) => {
    if (quantity <= 0) throw new ApiError(ErrorType.BAD_REQUEST, 400, "Invalid quantity");

    const existing = await CartRepository.findById(itemId);

    if (!existing || existing.userId !== userId) {
      throw new ApiError(ErrorType.NOT_FOUND, 404, "Cart item not found");
    }

    return CartRepository.updateQuantity(itemId, quantity);
  },

  removeItem: async (userId: number, itemId: number) => {
    const existing = await CartRepository.findById(itemId);

    if (!existing || existing.userId !== userId) {
      // idempotent delete → no error
      return;
    }

    await CartRepository.deleteItem(itemId);
  },

  clearCart: async (userId: number) => {
    await CartRepository.clearByUser(userId);
  }
};