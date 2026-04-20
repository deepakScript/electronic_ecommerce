// cart.route.ts
import { Router } from "express";
import { CartController } from "./cart.controller.js";
import { authMiddleware } from "@/middlewares/auth.js";


const router = Router();

router.get("/", authMiddleware, CartController.getCart);

router.post("/add", authMiddleware, CartController.addToCart);

router.put("/:itemId", authMiddleware, CartController.updateCartItem);

router.delete("/:itemId", authMiddleware, CartController.removeItem);

router.delete("/", authMiddleware, CartController.clearCart);

export default router;