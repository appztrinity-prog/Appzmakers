import { body, param, query } from 'express-validator';
import { optionalPasswordField, passwordField } from './common.validators.js';

const fullNameRules = [
  body('fullName')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Full name must be between 2 and 150 characters'),
  body('full_name')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Full name must be between 2 and 150 characters'),
  body().custom((_, { req }) => {
    const name = String(req.body.fullName || req.body.full_name || '').trim();
    if (!name) throw new Error('Please enter the manager\'s full name.');
    if (name.length < 2) throw new Error('Full name must be at least 2 characters.');
    return true;
  }),
];

export const createManagerValidator = [
  ...fullNameRules,
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address (e.g. name@example.com).')
    .normalizeEmail(),
  passwordField('password'),
  body('isActive').optional().isBoolean(),
  body('is_active').optional().isBoolean(),
  body('status').optional().isIn(['active', 'inactive']),
];

export const updateManagerValidator = [
  param('id').isInt({ min: 1 }).withMessage('Invalid manager id'),
  body('fullName')
    .optional({ values: 'falsy' })
    .trim()
    .notEmpty()
    .withMessage('Full name cannot be empty')
    .isLength({ min: 2, max: 150 })
    .withMessage('Full name must be between 2 and 150 characters'),
  body('full_name')
    .optional({ values: 'falsy' })
    .trim()
    .notEmpty()
    .withMessage('Full name cannot be empty')
    .isLength({ min: 2, max: 150 })
    .withMessage('Full name must be between 2 and 150 characters'),
  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address (e.g. name@example.com).')
    .normalizeEmail(),
  optionalPasswordField('password'),
  body('isActive').optional().isBoolean(),
  body('is_active').optional().isBoolean(),
  body('status').optional().isIn(['active', 'inactive']),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('isActive').optional().isBoolean(),
  body('is_active').optional().isBoolean(),
  body('status').optional().isIn(['active', 'inactive']),
  body().custom((_, { req }) => {
    if (
      req.body.isActive === undefined &&
      req.body.is_active === undefined &&
      req.body.status === undefined
    ) {
      throw new Error('isActive or status is required');
    }
    return true;
  }),
];

export const listManagersValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('isActive').optional().isIn(['true', 'false', '1', '0', true, false]),
  query('status').optional().isIn(['active', 'inactive']),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createManagerValidator,
  updateManagerValidator,
  idParamValidator,
  changeStatusValidator,
  listManagersValidator,
};
