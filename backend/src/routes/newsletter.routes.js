import { Router } from 'express';
import {
  subscribe,
  verify,
  unsubscribe,
  unsubscribeByQuery,
  trackOpen,
  trackClick,
} from '../controllers/newsletterController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { formRateLimiter } from '../middlewares/rateLimiter.js';
import {
  subscribeValidator,
  verifyValidator,
  unsubscribeValidator,
  unsubscribeQueryValidator,
  historyIdParamValidator,
} from '../validators/newsletterValidator.js';

const router = Router();

/**
 * POST /api/newsletter/subscribe
 */
router.post(
  '/subscribe',
  formRateLimiter,
  subscribeValidator,
  validate,
  subscribe
);

/**
 * POST /api/newsletter/verify
 */
router.post('/verify', verifyValidator, validate, verify);

/**
 * GET /api/newsletter/unsubscribe?token=
 */
router.get(
  '/unsubscribe',
  unsubscribeQueryValidator,
  validate,
  unsubscribeByQuery
);

/**
 * POST /api/newsletter/unsubscribe
 */
router.post('/unsubscribe', unsubscribeValidator, validate, unsubscribe);

/**
 * GET /api/newsletter/track/open/:historyId — open pixel
 */
router.get(
  '/track/open/:historyId',
  historyIdParamValidator,
  validate,
  trackOpen
);

/**
 * GET /api/newsletter/track/click/:historyId?url=
 */
router.get(
  '/track/click/:historyId',
  historyIdParamValidator,
  validate,
  trackClick
);

export default router;
