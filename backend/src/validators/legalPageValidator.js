import { body, param, query } from 'express-validator';
import { LEGAL_PAGE_STATUS } from '../constants/index.js';

const statusValues = Object.values(LEGAL_PAGE_STATUS);

export const createLegalPageValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 2, max: 200 }),
  body('slug').optional({ values: 'falsy' }).trim().isLength({ max: 191 }),
  body('content').trim().notEmpty().withMessage('Content is required'),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('display_order').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
];

export const updateLegalPageValidator = [
  param('id').isInt({ min: 1 }),
  body('title').optional().trim().notEmpty().isLength({ min: 2, max: 200 }),
  body('slug').optional({ values: 'falsy' }).trim().isLength({ max: 191 }),
  body('content').optional().trim().notEmpty().withMessage('Content cannot be empty'),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('display_order').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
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
  param('id').isInt({ min: 1 }),
  body('status')
    .notEmpty()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
];

export const listLegalPagesValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createLegalPageValidator,
  updateLegalPageValidator,
  idParamValidator,
  slugParamValidator,
  changeStatusValidator,
  listLegalPagesValidator,
};
