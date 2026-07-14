import { Router } from 'express';
import authRoutes from '@/modules/auth/auth.routes.js';
import productRoutes from '@/modules/product/product.route.js';
import userRoutes from '@/modules/user/user.route.js';
import categoryRoutes from '@/modules/category/category.routes.js';
import cartRoutes from '@/modules/cart/cart.route.js';
import orderRoutes from '@/modules/order/order.routes.js';
import inventoryRoutes from '@/modules/inventory/inventory.routes.js';
import paymentRoutes from '@/modules/payment/payment.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/payments', paymentRoutes);

export default router;
