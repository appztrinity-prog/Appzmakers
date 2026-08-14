import { body, param, query } from 'express-validator';
import {
  EVENT_TYPE,
  EVENT_MODE,
  EVENT_STATUS,
} from '../constants/index.js';

const statusValues = Object.values(EVENT_STATUS);
const typeValues = Object.values(EVENT_TYPE);
const modeValues = Object.values(EVENT_MODE);

const optionalJsonArray = (field) =>
  body(field)
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      if (Array.isArray(value)) return true;
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed)) return true;
        } catch {
          return true;
        }
        return true;
      }
      throw new Error(`${field} must be an array or JSON array string`);
    });

export const createEventValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 2, max: 255 }),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10 }),
  body('startDate')
    .notEmpty()
    .withMessage('Start date is required')
    .isISO8601(),
  body('endDate')
    .notEmpty()
    .withMessage('End date is required')
    .isISO8601(),
  body('registrationDeadline')
    .notEmpty()
    .withMessage('Registration deadline is required')
    .isISO8601(),
  body('capacity')
    .notEmpty()
    .withMessage('Capacity is required')
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive number'),
  body('mode').optional().isIn(modeValues),
  body('eventType').optional().isIn(typeValues),
  body('status').optional().isIn(statusValues),
  body('venueName')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 }),
  body('isFeatured').optional().isBoolean(),
  body('price').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('currency').optional({ values: 'falsy' }).isLength({ max: 10 }),
  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  optionalJsonArray('galleryImages'),
  optionalJsonArray('speakers'),
  optionalJsonArray('schedules'),
];

export const updateEventValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('title').optional().trim().notEmpty().isLength({ min: 2, max: 255 }),
  body('description').optional().trim().notEmpty().isLength({ min: 10 }),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
  body('registrationDeadline').optional().isISO8601(),
  body('capacity').optional().isInt({ min: 1 }),
  body('mode').optional().isIn(modeValues),
  body('eventType').optional().isIn(typeValues),
  body('status').optional().isIn(statusValues),
  body('isFeatured').optional().isBoolean(),
  body('price').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  optionalJsonArray('galleryImages'),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const eventIdParamValidator = [
  param('eventId')
    .isInt({ min: 1 })
    .withMessage('eventId must be a positive integer'),
];

export const slugParamValidator = [
  param('slug').trim().notEmpty().isLength({ max: 191 }),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('status')
    .notEmpty()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
];

export const featuredValidator = [
  param('id').isInt({ min: 1 }),
  body('isFeatured').optional().isBoolean(),
];

export const listEventsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('eventType').optional().isIn(typeValues),
  query('mode').optional().isIn(modeValues),
  query('isFeatured').optional().isIn(['true', 'false', '1', '0']),
  query('timeframe').optional().isIn(['upcoming', 'past']),
  query('city').optional().isLength({ max: 100 }),
  query('country').optional().isLength({ max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export const speakerValidator = [
  param('eventId').isInt({ min: 1 }),
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('designation').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('company').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('photo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('linkedin').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('displayOrder').optional().isInt({ min: 0 }),
];

export const updateSpeakerValidator = [
  param('eventId').isInt({ min: 1 }),
  param('speakerId').isInt({ min: 1 }),
  body('fullName').optional().trim().notEmpty(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

export const scheduleValidator = [
  param('eventId').isInt({ min: 1 }),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('startTime').notEmpty().isISO8601(),
  body('endTime').optional({ values: 'falsy' }).isISO8601(),
  body('speakerId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('displayOrder').optional().isInt({ min: 0 }),
];

export const updateScheduleValidator = [
  param('eventId').isInt({ min: 1 }),
  param('scheduleId').isInt({ min: 1 }),
  body('title').optional().trim().notEmpty(),
  body('startTime').optional().isISO8601(),
  body('endTime').optional({ values: 'falsy' }).isISO8601(),
  body('speakerId').optional({ values: 'falsy' }).isInt({ min: 1 }),
];

export default {
  createEventValidator,
  updateEventValidator,
  idParamValidator,
  eventIdParamValidator,
  slugParamValidator,
  changeStatusValidator,
  featuredValidator,
  listEventsValidator,
  speakerValidator,
  updateSpeakerValidator,
  scheduleValidator,
  updateScheduleValidator,
};
