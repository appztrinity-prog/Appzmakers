import { body, param, query } from 'express-validator';
import { FAQ_SECTION, FAQ_STATUS } from '../constants/index.js';

const statusValues = Object.values(FAQ_STATUS);
const sectionValues = Object.values(FAQ_SECTION);

export const createFaqValidator = [
  body('question')
    .trim()
    .notEmpty()
    .withMessage('Question is required')
    .isLength({ min: 5, max: 500 }),
  body('answer')
    .trim()
    .notEmpty()
    .withMessage('Answer is required')
    .isLength({ min: 10 }),
  body('section').optional().isIn(sectionValues),
  body('status').optional().isIn(statusValues),
  body('isFeatured').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

export const updateFaqValidator = [
  param('id').isInt({ min: 1 }),
  body('question').optional().trim().notEmpty().isLength({ min: 5, max: 500 }),
  body('answer').optional().trim().notEmpty().isLength({ min: 10 }),
  body('section').optional().isIn(sectionValues),
  body('status').optional().isIn(statusValues),
  body('isFeatured').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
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

export const featuredValidator = [
  param('id').isInt({ min: 1 }),
  body('isFeatured').optional().isBoolean(),
];

export const listFaqsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('section').optional().isIn(sectionValues),
  query('isFeatured').optional().isIn(['true', 'false', '1', '0']),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createFaqValidator,
  updateFaqValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  listFaqsValidator,
};
