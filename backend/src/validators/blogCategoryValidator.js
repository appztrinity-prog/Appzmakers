import { body, param, query } from 'express-validator';
import { BLOG_CATEGORY_STATUS } from '../constants/index.js';

const statusValues = Object.values(BLOG_CATEGORY_STATUS);

export const createBlogCategoryValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 150 }),
  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  body('description').optional({ values: 'falsy' }).isLength({ max: 5000 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
];

export const updateBlogCategoryValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Category name cannot be empty')
    .isLength({ min: 2, max: 150 }),
  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  body('description').optional({ values: 'falsy' }).isLength({ max: 5000 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const listBlogCategoriesValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createBlogCategoryValidator,
  updateBlogCategoryValidator,
  idParamValidator,
  listBlogCategoriesValidator,
};
