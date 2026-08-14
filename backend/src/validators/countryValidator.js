import { body, param, query } from 'express-validator';

export const createCountryValidator = [
  body('countryName')
    .trim()
    .notEmpty()
    .withMessage('Country name is required')
    .isLength({ min: 2, max: 150 }),
  body('countryCode')
    .trim()
    .notEmpty()
    .withMessage('Country code is required')
    .isLength({ min: 2, max: 10 }),
  body('isoCode').optional({ values: 'falsy' }).isLength({ max: 3 }),
  body('timezone').optional({ values: 'falsy' }).isLength({ max: 64 }),
  body('currency').optional({ values: 'falsy' }).isLength({ max: 10 }),
  body('language').optional({ values: 'falsy' }).isLength({ max: 50 }),
  body('isActive').optional().isBoolean(),
];

export const updateCountryValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('countryName')
    .optional()
    .trim()
    .notEmpty()
    .isLength({ min: 2, max: 150 }),
  body('countryCode').optional().trim().notEmpty().isLength({ min: 2, max: 10 }),
  body('isoCode').optional({ values: 'falsy' }).isLength({ max: 3 }),
  body('timezone').optional({ values: 'falsy' }).isLength({ max: 64 }),
  body('currency').optional({ values: 'falsy' }).isLength({ max: 10 }),
  body('language').optional({ values: 'falsy' }).isLength({ max: 50 }),
  body('isActive').optional().isBoolean(),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const listCountriesValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('isActive').optional().isIn(['true', 'false', '1', '0', true, false]),
  query('withManagers').optional().isIn(['true', 'false', '1', '0', true, false]),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createCountryValidator,
  updateCountryValidator,
  idParamValidator,
  listCountriesValidator,
};
