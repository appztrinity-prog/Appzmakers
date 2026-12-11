import { body, param, query } from 'express-validator';
import { CASE_STUDY_STATUS } from '../constants/index.js';
import { shortDescriptionWordLimit } from './textValidators.js';

const statusValues = Object.values(CASE_STUDY_STATUS);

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

const optionalJsonValue = (field) =>
  body(field)
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      if (typeof value === 'object') return true;
      if (typeof value === 'string') {
        try {
          JSON.parse(value);
          return true;
        } catch {
          throw new Error(`${field} must be valid JSON`);
        }
      }
      throw new Error(`${field} must be an object, array, or JSON string`);
    });

export const createCaseStudyValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 2, max: 255 }),

  body('clientName')
    .trim()
    .notEmpty()
    .withMessage('Client name is required')
    .isLength({ min: 2, max: 150 }),

  body('industry')
    .trim()
    .notEmpty()
    .withMessage('Industry is required')
    .isLength({ min: 2, max: 100 }),

  body('shortDescription')
    .trim()
    .notEmpty()
    .withMessage('Short description is required')
    .isLength({ min: 10 })
    .withMessage('Short description must be at least 10 characters')
    .custom(shortDescriptionWordLimit({ optional: false })),

  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),

  body('status')
    .optional()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),

  body('isFeatured').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),

  body('serviceId')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('serviceId must be a positive integer'),
  body('productId')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('productId must be a positive integer'),

  body('clientLogo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('coverImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('country').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('projectDuration').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('projectType').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('clientWebsite').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('videoUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('video_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('youtube_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoTitle').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('seoDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoKeywords').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('canonicalUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),

  optionalJsonArray('galleryImages'),
  optionalJsonArray('technologies'),
  optionalJsonArray('projectFeatures'),
  optionalJsonValue('projectStatistics'),
];

export const updateCaseStudyValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),

  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ min: 2, max: 255 }),

  body('clientName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Client name cannot be empty')
    .isLength({ min: 2, max: 150 }),

  body('industry')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Industry cannot be empty')
    .isLength({ min: 2, max: 100 }),

  body('shortDescription')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Short description cannot be empty')
    .isLength({ min: 10 })
    .withMessage('Short description must be at least 10 characters')
    .custom(shortDescriptionWordLimit({ optional: true })),

  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),

  body('status').optional().isIn(statusValues),
  body('isFeatured').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),

  body('serviceId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('productId').optional({ values: 'falsy' }).isInt({ min: 1 }),

  body('clientLogo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('coverImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('country').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('projectDuration').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('projectType').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('clientWebsite').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('videoUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('video_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('youtube_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoTitle').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('seoDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoKeywords').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('canonicalUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),

  optionalJsonArray('galleryImages'),
  optionalJsonArray('technologies'),
  optionalJsonArray('projectFeatures'),
  optionalJsonValue('projectStatistics'),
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

export const featuredValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean'),
];

export const reorderCaseStudiesValidator = [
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

export const listCaseStudiesValidator = [
  query('page').optional({ values: 'falsy' }).isInt({ min: 1 }),
  query('limit').optional({ values: 'falsy' }).isInt({ min: 1, max: 100 }),
  query('status').optional({ values: 'falsy' }).isIn(statusValues),
  query('isFeatured').optional({ values: 'falsy' }).isIn(['true', 'false', '1', '0']),
  query('industry').optional({ values: 'falsy' }).isLength({ max: 100 }),
  query('technology').optional({ values: 'falsy' }).isLength({ max: 100 }),
  query('country').optional({ values: 'falsy' }).isLength({ max: 100 }),
  query('serviceId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  query('productId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  query('search').optional({ values: 'falsy' }).isLength({ max: 200 }),
  query('sort').optional({ values: 'falsy' }).isString(),
  query('order').optional({ values: 'falsy' }).isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createCaseStudyValidator,
  updateCaseStudyValidator,
  idParamValidator,
  slugParamValidator,
  changeStatusValidator,
  featuredValidator,
  reorderCaseStudiesValidator,
  listCaseStudiesValidator,
};
