import { Router } from 'express';
import {
  createProduct,
  updateProduct,
  deleteProduct,
  getProduct,
  getProducts,
  changeStatus,
  reorderProducts,
} from '../controllers/productController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createProductValidator,
  updateProductValidator,
  idParamValidator,
  changeStatusValidator,
  reorderProductsValidator,
  listProductsValidator,
} from '../validators/productValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

/**
 * GET /api/admin/products
 */
router.get('/', ...adminOnly, listProductsValidator, validate, getProducts);

/**
 * PATCH /api/admin/products/reorder
 * Must be registered before /:id routes
 */
router.patch(
  '/reorder',
  ...adminOnly,
  reorderProductsValidator,
  validate,
  reorderProducts
);

/**
 * POST /api/admin/products
 */
router.post(
  '/',
  ...adminOnly,
  createProductValidator,
  validate,
  createProduct
);

/**
 * GET /api/admin/products/:id
 */
router.get('/:id', ...adminOnly, idParamValidator, validate, getProduct);

/**
 * PUT /api/admin/products/:id
 */
router.put(
  '/:id',
  ...adminOnly,
  updateProductValidator,
  validate,
  updateProduct
);

/**
 * DELETE /api/admin/products/:id
 */
router.delete(
  '/:id',
  ...adminOnly,
  idParamValidator,
  validate,
  deleteProduct
);

/**
 * PATCH /api/admin/products/:id/status
 */
router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

export default router;
