import { Router } from 'express';
import {
  submitEnquiry,
  getEnquiryStatus,
} from '../controllers/contactEnquiryController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { uploadSingle } from '../middlewares/uploadMiddleware.js';
import { formRateLimiter } from '../middlewares/rateLimiter.js';
import { requireTurnstile } from '../middlewares/turnstileMiddleware.js';
import {
  submitEnquiryValidator,
  enquiryNumberParamValidator,
} from '../validators/contactEnquiryValidator.js';

const router = Router();

/**
 * POST /api/contact — submit enquiry (optional attachment field "file")
 */
router.post(
  '/',
  formRateLimiter,
  uploadSingle('enquiry'),
  requireTurnstile,
  submitEnquiryValidator,
  validate,
  submitEnquiry
);

/**
 * GET /api/contact/status/:enquiryNumber
 */
router.get(
  '/status/:enquiryNumber',
  enquiryNumberParamValidator,
  validate,
  getEnquiryStatus
);

export default router;
