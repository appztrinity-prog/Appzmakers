import { Router } from 'express';
import {
  createService,
  updateService,
  deleteService,
  getService,
  getServices,
  changeStatus,
  reorderServices,
} from '../controllers/serviceController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createServiceValidator,
  updateServiceValidator,
  idParamValidator,
  changeStatusValidator,
  reorderServicesValidator,
  listServicesValidator,
} from '../validators/serviceValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

/**
 * GET /api/admin/services
 */
router.get('/', ...adminOnly, listServicesValidator, validate, getServices);

/**
 * PATCH /api/admin/services/reorder
 * Must be registered before /:id routes
 */
router.patch(
  '/reorder',
  ...adminOnly,
  reorderServicesValidator,
  validate,
  reorderServices
);

/**
 * POST /api/admin/services
 */
router.post(
  '/',
  ...adminOnly,
  createServiceValidator,
  validate,
  createService
);

/**
 * GET /api/admin/services/:id
 */
router.get('/:id', ...adminOnly, idParamValidator, validate, getService);

/**
 * PUT /api/admin/services/:id
 */
router.put(
  '/:id',
  ...adminOnly,
  updateServiceValidator,
  validate,
  updateService
);

/**
 * DELETE /api/admin/services/:id
 */
router.delete(
  '/:id',
  ...adminOnly,
  idParamValidator,
  validate,
  deleteService
);

/**
 * PATCH /api/admin/services/:id/status
 */
router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

export default router;
