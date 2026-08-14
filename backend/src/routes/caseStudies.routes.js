import { Router } from 'express';
import {
  getPublicCaseStudies,
  getCaseStudyBySlug,
} from '../controllers/caseStudyController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  listCaseStudiesValidator,
  slugParamValidator,
} from '../validators/caseStudyValidator.js';

const router = Router();

/**
 * GET /api/case-studies
 * Public — PUBLISHED case studies only
 */
router.get('/', listCaseStudiesValidator, validate, getPublicCaseStudies);

/**
 * GET /api/case-studies/:slug
 */
router.get('/:slug', slugParamValidator, validate, getCaseStudyBySlug);

export default router;
