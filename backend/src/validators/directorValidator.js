import { body, param, query } from 'express-validator';
import { DIRECTOR_STATUS } from '../constants/index.js';

const statusValues = Object.values(DIRECTOR_STATUS);

const optionalUrl = (field) =>
  body(field).optional({ values: 'falsy' }).isLength({ max: 500 });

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

const sharedFields = [
  body('image').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('tagline').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 4000 }),
  body('biography').optional({ values: 'falsy' }).isLength({ max: 20000 }),
  body('quote').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('email').optional({ values: 'falsy' }).isEmail().withMessage('email must be valid'),
  body('phone').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('location').optional({ values: 'falsy' }).isLength({ max: 255 }),
  optionalUrl('website'),
  optionalUrl('linkedin'),
  optionalUrl('twitter'),
  optionalUrl('facebook'),
  optionalUrl('instagram'),
  optionalUrl('youtube'),
  body('experienceYears').optional({ values: 'falsy' }).isFloat({ min: 0, max: 80 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
  optionalJsonArray('education'),
  optionalJsonArray('experience'),
  optionalJsonArray('achievements'),
  optionalJsonArray('specialties'),
];

export const createDirectorValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 150 }),
  body('designation')
    .trim()
    .notEmpty()
    .withMessage('Designation is required')
    .isLength({ min: 2, max: 150 }),
  ...sharedFields,
];

export const updateDirectorValidator = [
  param('id').isInt({ min: 1 }),
  body('name').optional().trim().notEmpty().isLength({ min: 2, max: 150 }),
  body('designation').optional().trim().notEmpty().isLength({ min: 2, max: 150 }),
  ...sharedFields,
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('status')
    .notEmpty()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
];

export const listDirectorsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createDirectorValidator,
  updateDirectorValidator,
  idParamValidator,
  changeStatusValidator,
  listDirectorsValidator,
};
