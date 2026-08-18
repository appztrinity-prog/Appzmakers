import { Router } from 'express';
import {
  createCaseStudy,
  updateCaseStudy,
  deleteCaseStudy,
  getCaseStudy,
  getCaseStudies,
  changeStatus,
  toggleFeatured,
  reorderCaseStudies,
} from '../controllers/caseStudyController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createCaseStudyValidator,
  updateCaseStudyValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  reorderCaseStudiesValidator,
  listCaseStudiesValidator,
} from '../validators/caseStudyValidator.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorizeAdminPanel,
];

/**
 * GET /api/admin/case-studies
 */
router.get('/', ...adminOnly, listCaseStudiesValidator, validate, getCaseStudies);

/**
 * PATCH /api/admin/case-studies/reorder
 * Must be registered before /:id routes
 */
router.patch(
  '/reorder',
  ...adminOnly,
  reorderCaseStudiesValidator,
  validate,
  reorderCaseStudies
);

/**
 * POST /api/admin/case-studies
 */
router.post(
  '/',
  ...adminOnly,
  createCaseStudyValidator,
  validate,
  createCaseStudy
);

/**
 * GET /api/admin/case-studies/:id
 */
router.get('/:id', ...adminOnly, idParamValidator, validate, getCaseStudy);

/**
 * PUT /api/admin/case-studies/:id
 */
router.put(
  '/:id',
  ...adminOnly,
  updateCaseStudyValidator,
  validate,
  updateCaseStudy
);

/**
 * DELETE /api/admin/case-studies/:id
 */
router.delete(
  '/:id',
  ...adminOnly,
  idParamValidator,
  validate,
  deleteCaseStudy
);

/**
 * PATCH /api/admin/case-studies/:id/status
 */
router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

/**
 * PATCH /api/admin/case-studies/:id/featured
 */
router.patch(
  '/:id/featured',
  ...adminOnly,
  featuredValidator,
  validate,
  toggleFeatured
);

export default router;
