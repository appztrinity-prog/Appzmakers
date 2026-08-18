import { body, param, query } from 'express-validator';
import { emailField, passwordField } from './common.validators.js';

export const createManagerValidator = [
  body('fullName').optional({ values: 'falsy' }).trim().isLength({ min: 2, max: 150 }),
  body('full_name').optional({ values: 'falsy' }).trim().isLength({ min: 2, max: 150 }),
  body('email').trim().notEmpty().isEmail().withMessage('Valid email is required'),
  passwordField('password'),
  body('isActive').optional().isBoolean(),
  body('is_active').optional().isBoolean(),
  body('status').optional().isIn(['active', 'inactive']),
  body().custom((_, { req }) => {
    const name = String(req.body.fullName || req.body.full_name || '').trim();
    if (!name) throw new Error('Full name is required');
    return true;
  }),
];

export const updateManagerValidator = [
  param('id').isInt({ min: 1 }),
  body('fullName').optional({ values: 'falsy' }).trim().isLength({ min: 2, max: 150 }),
  body('full_name').optional({ values: 'falsy' }).trim().isLength({ min: 2, max: 150 }),
  body('email').optional().trim().isEmail(),
  body('password').optional({ values: 'falsy' }).isLength({ min: 8 }),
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
