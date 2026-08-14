import { Router } from 'express';
import {
  createFaq,
  updateFaq,
  deleteFaq,
  getFaq,
  getFaqs,
  changeStatus,
  toggleFeatured,
} from '../controllers/faqController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createFaqValidator,
  updateFaqValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  listFaqsValidator,
} from '../validators/faqValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get('/', ...adminOnly, listFaqsValidator, validate, getFaqs);
router.post('/', ...adminOnly, createFaqValidator, validate, createFaq);
router.get('/:id', ...adminOnly, idParamValidator, validate, getFaq);
router.put('/:id', ...adminOnly, updateFaqValidator, validate, updateFaq);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteFaq);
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

export default router;
