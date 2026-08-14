import { Router } from 'express';
import {
  createEvent,
  updateEvent,
  deleteEvent,
  getEvent,
  getEvents,
  changeStatus,
  toggleFeatured,
} from '../controllers/eventController.js';
import {
  listSpeakers,
  createSpeaker,
  updateSpeaker,
  deleteSpeaker,
} from '../controllers/eventSpeakerController.js';
import {
  listSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
} from '../controllers/eventScheduleController.js';
import {
  listRegistrations,
  changeRegistrationStatus,
} from '../controllers/eventRegistrationController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createEventValidator,
  updateEventValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  listEventsValidator,
  speakerValidator,
  updateSpeakerValidator,
  scheduleValidator,
  updateScheduleValidator,
  eventIdParamValidator,
} from '../validators/eventValidator.js';
import {
  listRegistrationsValidator,
  changeRegistrationStatusValidator,
} from '../validators/registrationValidator.js';
import { ROLES } from '../constants/index.js';
import { param } from 'express-validator';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get('/', ...adminOnly, listEventsValidator, validate, getEvents);
router.post('/', ...adminOnly, createEventValidator, validate, createEvent);

// Nested resource routes before /:id generic handlers where needed
router.get(
  '/:eventId/speakers',
  ...adminOnly,
  eventIdParamValidator,
  validate,
  listSpeakers
);
router.post(
  '/:eventId/speakers',
  ...adminOnly,
  speakerValidator,
  validate,
  createSpeaker
);
router.put(
  '/:eventId/speakers/:speakerId',
  ...adminOnly,
  updateSpeakerValidator,
  validate,
  updateSpeaker
);
router.delete(
  '/:eventId/speakers/:speakerId',
  ...adminOnly,
  eventIdParamValidator,
  param('speakerId').isInt({ min: 1 }),
  validate,
  deleteSpeaker
);

router.get(
  '/:eventId/schedules',
  ...adminOnly,
  eventIdParamValidator,
  validate,
  listSchedules
);
router.post(
  '/:eventId/schedules',
  ...adminOnly,
  scheduleValidator,
  validate,
  createSchedule
);
router.put(
  '/:eventId/schedules/:scheduleId',
  ...adminOnly,
  updateScheduleValidator,
  validate,
  updateSchedule
);
router.delete(
  '/:eventId/schedules/:scheduleId',
  ...adminOnly,
  eventIdParamValidator,
  param('scheduleId').isInt({ min: 1 }),
  validate,
  deleteSchedule
);

router.get(
  '/:eventId/registrations',
  ...adminOnly,
  listRegistrationsValidator,
  validate,
  listRegistrations
);
router.patch(
  '/:eventId/registrations/:registrationId/status',
  ...adminOnly,
  changeRegistrationStatusValidator,
  validate,
  changeRegistrationStatus
);

router.get('/:id', ...adminOnly, idParamValidator, validate, getEvent);
router.put('/:id', ...adminOnly, updateEventValidator, validate, updateEvent);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteEvent);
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
