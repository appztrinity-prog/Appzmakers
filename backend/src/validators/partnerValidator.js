import { body, param, query } from 'express-validator';
import { PARTNER_STATUS } from '../constants/index.js';

const statusValues = Object.values(PARTNER_STATUS);

export const createPartnerValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 2, max: 200 }),
  body('logo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('coverImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('cover_image').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('shortDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('short_description').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 10000 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('display_order').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
];

export const updatePartnerValidator = [
  param('id').isInt({ min: 1 }),
  body('title').optional().trim().notEmpty().isLength({ min: 2, max: 200 }),
  body('logo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('coverImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('cover_image').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('shortDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('short_description').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 10000 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('display_order').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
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

export const listPartnersValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createPartnerValidator,
  updatePartnerValidator,
  idParamValidator,
  changeStatusValidator,
  listPartnersValidator,
};
