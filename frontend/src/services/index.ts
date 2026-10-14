/**
 * Barrel export — re-exports all service singletons and classes.
 *
 * Usage:
 *   import { authService, productService } from '@/services';
 */

export { AuthService,     authService     } from './authService';
export { ProductService,  productService  } from './productService';
export { CategoryService, categoryService } from './categoryService';
export { CartService,     cartService     } from './cartService';
export { OrderService,    orderService    } from './orderService';
export { UserService,     userService     } from './userService';
