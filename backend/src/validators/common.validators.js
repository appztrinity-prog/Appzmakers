/**
 * Shared validation helpers using express-validator
 * Module-specific validators will be added with business modules.
 */
import { body, param, query } from 'express-validator';

export const idParam = (field = 'id') =>
  param(field).isInt({ min: 1 }).withMessage(`${field} must be a positive integer`);

export const paginationQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100'),
];

export const emailField = (field = 'email') =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address (e.g. name@example.com).')
    .normalizeEmail();

export const passwordField = (field = 'password') =>
  body(field)
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters.')
    .matches(/[A-Z]/)
    .withMessage('Password must include at least one uppercase letter (A–Z).')
    .matches(/[a-z]/)
    .withMessage('Password must include at least one lowercase letter (a–z).')
    .matches(/[0-9]/)
    .withMessage('Password must include at least one number (0–9).');

/** Optional password — full rules only when a new password is provided. */
export const optionalPasswordField = (field = 'password') =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters.')
    .matches(/[A-Z]/)
    .withMessage('Password must include at least one uppercase letter (A–Z).')
    .matches(/[a-z]/)
    .withMessage('Password must include at least one lowercase letter (a–z).')
    .matches(/[0-9]/)
    .withMessage('Password must include at least one number (0–9).');

export default {
  idParam,
  paginationQuery,
  emailField,
  passwordField,
  optionalPasswordField,
};
