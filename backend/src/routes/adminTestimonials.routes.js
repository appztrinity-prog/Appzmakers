import { Router } from 'express';
import {
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getTestimonial,
  getTestimonials,
  changeStatus,
  toggleFeatured,
  verifyTestimonial,
  reorderTestimonials,
} from '../controllers/testimonialController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createTestimonialValidator,
  updateTestimonialValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  verifyValidator,
  reorderValidator,
  listTestimonialsValidator,
} from '../validators/testimonialValidator.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorizeAdminPanel,
];

router.get('/', ...adminOnly, listTestimonialsValidator, validate, getTestimonials);

router.patch(
  '/reorder',
  ...adminOnly,
  reorderValidator,
  validate,
  reorderTestimonials
);

router.post(
  '/',
  ...adminOnly,
  createTestimonialValidator,
  validate,
  createTestimonial
);

router.get('/:id', ...adminOnly, idParamValidator, validate, getTestimonial);

router.put(
  '/:id',
  ...adminOnly,
  updateTestimonialValidator,
  validate,
  updateTestimonial
);

router.delete(
  '/:id',
  ...adminOnly,
  idParamValidator,
  validate,
  deleteTestimonial
);

router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

router.patch(
  '/:id/featured',
  ...adminOnly,
  featuredValidator,
  validate,
  toggleFeatured
);

router.patch(
  '/:id/verify',
  ...adminOnly,
  verifyValidator,
  validate,
  verifyTestimonial
);

export default router;
