import { Router } from 'express';
import {
  submitConsultation,
  getConsultationStatus,
  getPublicConsultants,
  getConsultantAvailability,
} from '../controllers/consultationController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { formRateLimiter } from '../middlewares/rateLimiter.js';
import { requireTurnstile } from '../middlewares/turnstileMiddleware.js';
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
  requireTurnstile,
  submitConsultationValidator,
  validate,
  submitConsultation
);

/**
 * GET /api/consultations/consultants
 * Public list of active consultants (with country info).
 */
router.get('/consultants', getPublicConsultants);

/**
 * GET /api/consultations/availability
 * 7-day available consultation slots for a consultant.
 */
router.get('/availability', getConsultantAvailability);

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
