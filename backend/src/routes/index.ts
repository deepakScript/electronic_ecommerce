import { Router } from 'express';
import authRoutes from '@/modules/auth/auth.routes.js';
import productRoutes from '@/modules/product/product.route.js';
import userRoutes from '@/modules/user/user.route.js';
import categoryRoutes from '@/modules/category/category.routes.js';
import cartRoutes from '@/modules/cart/cart.route.js';
import categoryRoutes from '@/modules/category/category.routes.js';
import cartRoutes from '@/modules/cart/cart.route.js';
import orderRoutes from '@/modules/order/order.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/users', userRoutes);

export default router;
