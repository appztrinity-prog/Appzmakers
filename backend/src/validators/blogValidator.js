import { body, param, query } from 'express-validator';
import { BLOG_STATUS } from '../constants/index.js';

const statusValues = Object.values(BLOG_STATUS);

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

export const createBlogValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 2, max: 255 }),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 20 })
    .withMessage('Content must be at least 20 characters'),
  body('categoryId')
    .notEmpty()
    .withMessage('Category is required')
    .isInt({ min: 1 })
    .withMessage('categoryId must be a positive integer'),
  body('excerpt').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  body('status').optional().isIn(statusValues),
  body('isFeatured').optional().isBoolean(),
  body('allowComments').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('authorId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('publishedAt').optional({ values: 'falsy' }).isISO8601(),
  body('coverImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoTitle').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('seoDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoKeywords').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('canonicalUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  optionalJsonArray('galleryImages'),
  optionalJsonArray('tags'),
  optionalJsonArray('tagNames'),
];

export const updateBlogValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ min: 2, max: 255 }),
  body('content')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Content cannot be empty')
    .isLength({ min: 20 }),
  body('categoryId').optional().isInt({ min: 1 }),
  body('excerpt').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  body('status').optional().isIn(statusValues),
  body('isFeatured').optional().isBoolean(),
  body('allowComments').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('authorId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('publishedAt').optional({ values: 'falsy' }).isISO8601(),
  body('coverImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoTitle').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('seoDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoKeywords').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('canonicalUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  optionalJsonArray('galleryImages'),
  optionalJsonArray('tags'),
  optionalJsonArray('tagNames'),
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
  body('publishedAt').optional({ values: 'falsy' }).isISO8601(),
];

export const featuredValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('isFeatured').optional().isBoolean(),
];

export const listBlogsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('isFeatured').optional().isIn(['true', 'false', '1', '0']),
  query('categoryId').optional().isInt({ min: 1 }),
  query('authorId').optional().isInt({ min: 1 }),
  query('category').optional().isLength({ max: 150 }),
  query('tag').optional().isLength({ max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('keyword').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createBlogValidator,
  updateBlogValidator,
  idParamValidator,
  slugParamValidator,
  changeStatusValidator,
  featuredValidator,
  listBlogsValidator,
};
