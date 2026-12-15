import { body, param, query } from 'express-validator';
import { SERVICE_STATUS } from '../constants/index.js';
import { shortDescriptionWordLimit } from './textValidators.js';

const statusValues = Object.values(SERVICE_STATUS);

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
          // comma-separated allowed
          return true;
        }
        return true;
      }
      throw new Error(`${field} must be an array or JSON array string`);
    });

export const createServiceValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 2, max: 255 })
    .withMessage('Title must be between 2 and 255 characters'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters'),

  body('shortDescription')
    .optional({ values: 'falsy' })
    .custom(shortDescriptionWordLimit({ optional: true })),

  body('slug')
    .optional({ values: 'falsy' })
    .isLength({ max: 191 })
    .withMessage('slug must be at most 191 characters')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),

  body('startingPrice')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0 })
    .withMessage('startingPrice must be a positive number'),

  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('displayOrder must be a non-negative integer'),

  body('isFeatured')
    .optional({ values: 'null' })
    .customSanitizer((value) => {
      if (value === true || value === 'true' || value === 1 || value === '1') return true;
      if (value === false || value === 'false' || value === 0 || value === '0') return false;
      return value;
    })
    .isBoolean()
    .withMessage('isFeatured must be a boolean'),

  body('status')
    .optional()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),

  body('icon').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('featuredImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),

  optionalJsonArray('features'),
  optionalJsonArray('technologies'),
  optionalJsonArray('keyBenefits'),
  optionalJsonArray('idealFor'),
  optionalJsonArray('industries'),
  optionalJsonArray('developmentProcess'),
  optionalJsonArray('whyChooseUs'),

  body('heading').optional({ values: 'falsy' }).isLength({ max: 255 }),

  body('categoryId')
    .optional({ values: 'null' })
    .isInt({ min: 1 })
    .withMessage('categoryId must be a positive integer'),

  body('mainCategoryName')
    .optional({ values: 'falsy' })
    .isLength({ max: 150 }),

  body('newMainCategory.name')
    .optional({ values: 'falsy' })
    .isLength({ max: 150 }),
];

export const updateServiceValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),

  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ min: 2, max: 255 }),

  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ min: 10 }),

  body('shortDescription')
    .optional({ values: 'falsy' })
    .custom(shortDescriptionWordLimit({ optional: true })),

  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),

  body('startingPrice')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0 })
    .withMessage('startingPrice must be a positive number'),

  body('displayOrder')
    .optional()
    .isInt({ min: 0 }),

  body('isFeatured')
    .optional({ values: 'null' })
    .customSanitizer((value) => {
      if (value === true || value === 'true' || value === 1 || value === '1') return true;
      if (value === false || value === 'false' || value === 0 || value === '0') return false;
      return value;
    })
    .isBoolean()
    .withMessage('isFeatured must be a boolean'),

  body('status')
    .optional()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),

  body('icon').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('featuredImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),

  optionalJsonArray('features'),
  optionalJsonArray('technologies'),
  optionalJsonArray('keyBenefits'),
  optionalJsonArray('idealFor'),
  optionalJsonArray('industries'),
  optionalJsonArray('developmentProcess'),
  optionalJsonArray('whyChooseUs'),

  body('heading').optional({ values: 'falsy' }).isLength({ max: 255 }),

  body('categoryId')
    .optional({ values: 'null' })
    .isInt({ min: 1 })
    .withMessage('categoryId must be a positive integer'),

  body('mainCategoryName')
    .optional({ values: 'falsy' })
    .isLength({ max: 150 }),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const slugParamValidator = [
  param('slug')
    .trim()
    .notEmpty()
    .withMessage('slug is required')
    .isLength({ max: 191 }),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('status')
    .notEmpty()
    .withMessage('status is required')
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
];

export const reorderServicesValidator = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('items must be a non-empty array'),
  body('items.*.id')
    .isInt({ min: 1 })
    .withMessage('each item.id must be a positive integer'),
  body('items.*.displayOrder')
    .isInt({ min: 0 })
    .withMessage('each item.displayOrder must be a non-negative integer'),
];

export const listServicesValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('isFeatured').optional().isIn(['true', 'false', '1', '0']),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
  query('categoryId').optional().isInt({ min: 1 }),
  query('categorySlug').optional().isLength({ max: 191 }),
];

export default {
  createServiceValidator,
  updateServiceValidator,
  idParamValidator,
  slugParamValidator,
  changeStatusValidator,
  reorderServicesValidator,
  listServicesValidator,
};
