import { body, param, query } from 'express-validator';
import {
  NEWSLETTER_SUBSCRIBER_STATUS,
  NEWSLETTER_SOURCE,
} from '../constants/index.js';

const statusValues = Object.values(NEWSLETTER_SUBSCRIBER_STATUS);
const sourceValues = Object.values(NEWSLETTER_SOURCE);

export const subscribeValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address (e.g. name@example.com).')
    .normalizeEmail(),
  body('fullName').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('country').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('preferredLanguage')
    .optional({ values: 'falsy' })
    .isLength({ max: 50 }),
  body('source')
    .optional()
    .isIn(sourceValues)
    .withMessage(`source must be one of: ${sourceValues.join(', ')}`),
];

export const verifyValidator = [
  body('token')
    .trim()
    .notEmpty()
    .withMessage('Verification token is required')
    .isLength({ min: 16, max: 128 }),
];

export const unsubscribeValidator = [
  body('token')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 16, max: 128 }),
  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .normalizeEmail(),
  body().custom((_, { req }) => {
    if (!req.body.token && !req.body.email) {
      throw new Error('token or email is required');
    }
    return true;
  }),
];

export const unsubscribeQueryValidator = [
  query('token')
    .trim()
    .notEmpty()
    .withMessage('Unsubscribe token is required')
    .isLength({ min: 16, max: 128 })
    .withMessage('Invalid unsubscribe token'),
];

export const sendNewsletterValidator = [
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 3, max: 255 })
    .withMessage('Subject must be between 3 and 255 characters'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10 })
    .withMessage('Message must be at least 10 characters'),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const historyIdParamValidator = [
  param('historyId')
    .isInt({ min: 1 })
    .withMessage('historyId must be a positive integer'),
];

export const listSubscribersValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('status').optional().isIn([...statusValues, 'active']),
  query('isVerified').optional().isIn(['true', 'false', '1', '0', true, false]),
  query('country').optional().isLength({ max: 100 }),
  query('preferredLanguage').optional().isLength({ max: 50 }),
  query('language').optional().isLength({ max: 50 }),
  query('source').optional().isIn(sourceValues),
  query('sort')
    .optional()
    .isIn([
      'newest',
      'oldest',
      'lastEmailSent',
      'last_email_sent',
      'last-email-sent',
    ]),
  query('format').optional().isIn(['csv', 'excel', 'xlsx']),
];

export default {
  subscribeValidator,
  verifyValidator,
  unsubscribeValidator,
  unsubscribeQueryValidator,
  sendNewsletterValidator,
  idParamValidator,
  historyIdParamValidator,
  listSubscribersValidator,
};
