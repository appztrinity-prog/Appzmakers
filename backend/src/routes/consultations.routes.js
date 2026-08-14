import { Router } from 'express';
import {
  submitConsultation,
  getConsultationStatus,
} from '../controllers/consultationController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { formRateLimiter } from '../middlewares/rateLimiter.js';
import {
  submitConsultationValidator,
  bookingNumberParamValidator,
} from '../validators/consultationValidator.js';

const router = Router();

/**
 * POST /api/consultations
 * Public consultation booking submission.
 */
router.post(
  '/',
  formRateLimiter,
  submitConsultationValidator,
  validate,
  submitConsultation
);

/**
 * GET /api/consultations/status/:bookingNumber
 * Public booking status tracking.
 */
router.get(
  '/status/:bookingNumber',
  bookingNumberParamValidator,
  validate,
  getConsultationStatus
);

export default router;
