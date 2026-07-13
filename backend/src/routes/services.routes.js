import { Router } from 'express';
import {
  getPublicServices,
  getServiceBySlug,
} from '../controllers/serviceController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  listServicesValidator,
  slugParamValidator,
} from '../validators/serviceValidator.js';

const router = Router();

/**
 * GET /api/services
 * Public — ACTIVE services only
 */
router.get('/', listServicesValidator, validate, getPublicServices);

/**
 * GET /api/services/:slug
 */
router.get('/:slug', slugParamValidator, validate, getServiceBySlug);

export default router;
