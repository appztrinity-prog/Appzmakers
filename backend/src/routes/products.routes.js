import { Router } from 'express';
import {
  getPublicProducts,
  getProductBySlug,
} from '../controllers/productController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  listProductsValidator,
  slugParamValidator,
} from '../validators/productValidator.js';

const router = Router();

/**
 * GET /api/products
 * Public — PUBLISHED products only
 */
router.get('/', listProductsValidator, validate, getPublicProducts);

/**
 * GET /api/products/:slug
 */
router.get('/:slug', slugParamValidator, validate, getProductBySlug);

export default router;
