import { Router } from 'express';
import {
  sendProductRequestOtp,
  verifyProductRequestOtp,
  submitProductRequest,
} from '../controllers/productRequestController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { formRateLimiter, authRateLimiter } from '../middlewares/rateLimiter.js';
import { requireTurnstile } from '../middlewares/turnstileMiddleware.js';
import {
  sendProductRequestOtpValidator,
  verifyProductRequestOtpValidator,
  submitProductRequestValidator,
} from '../validators/productRequestValidator.js';

const router = Router();

router.post(
  '/email-otp/send',
  authRateLimiter,
  sendProductRequestOtpValidator,
  validate,
  sendProductRequestOtp
);

router.post(
  '/email-otp/verify',
  authRateLimiter,
  verifyProductRequestOtpValidator,
  validate,
  verifyProductRequestOtp
);

router.post(
  '/',
  formRateLimiter,
  requireTurnstile,
  submitProductRequestValidator,
  validate,
  submitProductRequest
);

export default router;
