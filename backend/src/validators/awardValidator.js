import { body, param, query } from 'express-validator';
import { AWARD_STATUS, AWARD_TYPE } from '../constants/index.js';

const statusValues = Object.values(AWARD_STATUS);
const typeValues = Object.values(AWARD_TYPE);

export const createAwardValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 2, max: 200 }),
  body('type').optional().isIn(typeValues).withMessage(`type must be one of: ${typeValues.join(', ')}`),
  body('organization').optional({ values: 'falsy' }).isLength({ max: 200 }),
  body('year').optional({ values: 'falsy' }).isLength({ max: 20 }),
  body('image').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 4000 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
];

export const updateAwardValidator = [
  param('id').isInt({ min: 1 }),
  body('title').optional().trim().notEmpty().isLength({ min: 2, max: 200 }),
  body('type').optional().isIn(typeValues).withMessage(`type must be one of: ${typeValues.join(', ')}`),
  body('organization').optional({ values: 'falsy' }).isLength({ max: 200 }),
  body('year').optional({ values: 'falsy' }).isLength({ max: 20 }),
  body('image').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 4000 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('status').notEmpty().isIn(statusValues).withMessage(`status must be one of: ${statusValues.join(', ')}`),
];

export const listAwardsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('type').optional().isIn(typeValues),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createAwardValidator,
  updateAwardValidator,
  idParamValidator,
  changeStatusValidator,
  listAwardsValidator,
};
