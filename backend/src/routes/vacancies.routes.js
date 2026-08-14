import { Router } from 'express';
import {
  getPublicVacancies,
  getFeaturedVacancies,
  getLatestVacancies,
  getPublicVacancy,
} from '../controllers/vacancyController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  listVacanciesValidator,
  slugParamValidator,
} from '../validators/vacancyValidator.js';

const router = Router();

/**
 * GET /api/vacancies — published only
 */
router.get('/', listVacanciesValidator, validate, getPublicVacancies);

/**
 * GET /api/vacancies/featured
 */
router.get(
  '/featured',
  listVacanciesValidator,
  validate,
  getFeaturedVacancies
);

/**
 * GET /api/vacancies/latest
 */
router.get('/latest', listVacanciesValidator, validate, getLatestVacancies);

/**
 * GET /api/vacancies/:slug
 */
router.get('/:slug', slugParamValidator, validate, getPublicVacancy);

export default router;
