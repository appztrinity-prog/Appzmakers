import { Router } from 'express';
import {
  submitQuotation,
  getQuotationStatus,
} from '../controllers/quotationController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { uploadSingle } from '../middlewares/uploadMiddleware.js';
import { formRateLimiter } from '../middlewares/rateLimiter.js';
import { requireTurnstile } from '../middlewares/turnstileMiddleware.js';
import {
  submitQuotationValidator,
  quotationNumberParamValidator,
} from '../validators/quotationValidator.js';

const router = Router();

/**
 * POST /api/quotation-request
 * Optional SRS attachment via multipart field "file"
 */
router.post(
  '/',
  formRateLimiter,
  uploadSingle('srs'),
  requireTurnstile,
  submitQuotationValidator,
  validate,
  submitQuotation
);

/**
 * GET /api/quotation-request/status/:quotationNumber
 */
router.get(
  '/status/:quotationNumber',
  quotationNumberParamValidator,
  validate,
  getQuotationStatus
);

export default router;
