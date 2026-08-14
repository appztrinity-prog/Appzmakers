import { Router } from 'express';
import {
  getPublicEvents,
  getUpcomingEvents,
  getPastEvents,
  getEventBySlug,
} from '../controllers/eventController.js';
import { registerForEvent } from '../controllers/eventRegistrationController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  listEventsValidator,
  slugParamValidator,
} from '../validators/eventValidator.js';
import { registerValidator } from '../validators/registrationValidator.js';

const router = Router();

/**
 * GET /api/events
 * Published upcoming events by default
 */
router.get('/', listEventsValidator, validate, getPublicEvents);

/**
 * GET /api/events/upcoming
 */
router.get('/upcoming', listEventsValidator, validate, getUpcomingEvents);

/**
 * GET /api/events/past
 */
router.get('/past', listEventsValidator, validate, getPastEvents);

/**
 * POST /api/events/:id/register
 */
router.post(
  '/:id/register',
  registerValidator,
  validate,
  registerForEvent
);

/**
 * GET /api/events/:slug
 */
router.get('/:slug', slugParamValidator, validate, getEventBySlug);

export default router;
