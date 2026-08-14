import { body, param, query } from 'express-validator';
import { EVENT_REGISTRATION_STATUS } from '../constants/index.js';

const statusValues = Object.values(EVENT_REGISTRATION_STATUS);

export const registerValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 150 }),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Email must be valid'),
  body('phone').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('company').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('designation').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('country').optional({ values: 'falsy' }).isLength({ max: 100 }),
];

export const listRegistrationsValidator = [
  param('eventId').isInt({ min: 1 }),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('search').optional().isLength({ max: 200 }),
];

export const changeRegistrationStatusValidator = [
  param('eventId').isInt({ min: 1 }),
  param('registrationId').isInt({ min: 1 }),
  body('status')
    .notEmpty()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
];

export default {
  registerValidator,
  listRegistrationsValidator,
  changeRegistrationStatusValidator,
};
