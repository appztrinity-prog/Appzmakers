import { body, param, query } from 'express-validator';
import { PRODUCT_STATUS } from '../constants/index.js';
import { shortDescriptionWordLimit } from './textValidators.js';

const statusValues = Object.values(PRODUCT_STATUS);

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

const optionalUrl = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .isLength({ max: 500 })
    .withMessage(`${field} must be at most 500 characters`);

export const createProductValidator = [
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

  body('category')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Category must be between 2 and 100 characters'),

  body('shortDescription')
    .optional({ values: 'falsy' })
    .custom(shortDescriptionWordLimit({ optional: true })),

  body('slug')
    .optional({ values: 'falsy' })
    .isLength({ max: 191 })
    .withMessage('slug must be at most 191 characters')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),

  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('displayOrder must be a non-negative integer'),

  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean'),

  body('status')
    .optional()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),

  body('logo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('thumbnail').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoTitle').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('seoDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoKeywords').optional({ values: 'falsy' }).isLength({ max: 500 }),

  optionalUrl('liveDemoUrl'),
  optionalUrl('githubUrl'),
  optionalUrl('documentationUrl'),
  optionalUrl('videoUrl'),
  optionalUrl('video_url'),
  optionalUrl('youtube_url'),

  optionalJsonArray('galleryImages'),
  optionalJsonArray('technologies'),
  optionalJsonArray('features'),
  optionalJsonArray('platforms'),
  optionalJsonArray('clients'),
  optionalJsonArray('relatedServices'),
];

export const updateProductValidator = [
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

  body('category')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 100 }),

  body('shortDescription')
    .optional({ values: 'falsy' })
    .custom(shortDescriptionWordLimit({ optional: true })),

  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),

  body('displayOrder').optional().isInt({ min: 0 }),
  body('isFeatured').optional().isBoolean(),

  body('status')
    .optional()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),

  body('logo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('thumbnail').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoTitle').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('seoDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoKeywords').optional({ values: 'falsy' }).isLength({ max: 500 }),

  optionalUrl('liveDemoUrl'),
  optionalUrl('githubUrl'),
  optionalUrl('documentationUrl'),
  optionalUrl('videoUrl'),
  optionalUrl('video_url'),
  optionalUrl('youtube_url'),

  optionalJsonArray('galleryImages'),
  optionalJsonArray('technologies'),
  optionalJsonArray('features'),
  optionalJsonArray('platforms'),
  optionalJsonArray('clients'),
  optionalJsonArray('relatedServices'),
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

export const reorderProductsValidator = [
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

export const listProductsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('isFeatured').optional().isIn(['true', 'false', '1', '0']),
  query('category').optional().isLength({ max: 100 }),
  query('technology').optional().isLength({ max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createProductValidator,
  updateProductValidator,
  idParamValidator,
  slugParamValidator,
  changeStatusValidator,
  reorderProductsValidator,
  listProductsValidator,
};
