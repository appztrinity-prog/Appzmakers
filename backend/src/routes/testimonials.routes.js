import { Router } from 'express';
import {
  getPublicTestimonials,
  getFeaturedTestimonials,
  getPublicTestimonial,
} from '../controllers/testimonialController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  listTestimonialsValidator,
  idParamValidator,
} from '../validators/testimonialValidator.js';

const router = Router();

/**
 * GET /api/testimonials — published only
 */
router.get('/', listTestimonialsValidator, validate, getPublicTestimonials);

/**
 * GET /api/testimonials/featured
 */
router.get(
  '/featured',
  listTestimonialsValidator,
  validate,
  getFeaturedTestimonials
);

/**
 * GET /api/testimonials/:id
 */
router.get('/:id', idParamValidator, validate, getPublicTestimonial);

export default router;
