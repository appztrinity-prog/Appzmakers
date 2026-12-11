import { body, param, query } from 'express-validator';

export const createCountryManagerValidator = [
  body('countryName')
    .custom((value, { req }) => {
      const name = String(value || req.body.country || '').trim();
      const id = req.body.countryId;
      if (!name && (id === undefined || id === null || id === '')) {
        throw new Error('Country is required');
      }
      if (name && (name.length < 2 || name.length > 150)) {
        throw new Error('Country must be 2–150 characters');
      }
      return true;
    }),
  body('country')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 150 }),
  body('countryId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('managerName')
    .trim()
    .notEmpty()
    .withMessage('Consultant name is required')
    .isLength({ min: 2, max: 150 }),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .normalizeEmail(),
  body('designation').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('phone').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('whatsappNumber').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('googleCalendarEmail')
    .optional({ values: 'falsy' })
    .isEmail()
    .normalizeEmail(),
  body('profileImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('availableSchedule').optional(),
  body('isActive').optional().isBoolean(),
];

export const updateCountryManagerValidator = [
  param('id').isInt({ min: 1 }),
  body('countryName')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 150 }),
  body('country')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 150 }),
  body('countryId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('managerName')
    .optional()
    .trim()
    .notEmpty()
    .isLength({ min: 2, max: 150 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('designation').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('phone').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('whatsappNumber').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('googleCalendarEmail')
    .optional({ values: 'falsy' })
    .isEmail()
    .normalizeEmail(),
  body('profileImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('availableSchedule').optional(),
  body('isActive').optional().isBoolean(),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('isActive')
    .notEmpty()
    .withMessage('isActive is required')
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

export const listCountryManagersValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('countryId').optional().isInt({ min: 1 }),
  query('isActive').optional().isIn(['true', 'false', '1', '0', true, false]),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createCountryManagerValidator,
  updateCountryManagerValidator,
  idParamValidator,
  changeStatusValidator,
  listCountryManagersValidator,
};
