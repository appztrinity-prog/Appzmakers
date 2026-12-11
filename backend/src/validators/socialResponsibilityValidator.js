import { body, param, query } from 'express-validator';
import { ASR_STATUS } from '../constants/index.js';

const statusValues = Object.values(ASR_STATUS);

export const createAsrValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 2, max: 200 }),
  body('slug').optional({ values: 'falsy' }).isLength({ max: 220 }),
  body('shortDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('short_description').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 25000 }),
  body('icon').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('banner_image').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('videoUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('video_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('youtube_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('display_order').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
];

export const updateAsrValidator = [
  param('id').isInt({ min: 1 }),
  body('title').optional().trim().notEmpty().isLength({ min: 2, max: 200 }),
  body('slug').optional({ values: 'falsy' }).isLength({ max: 220 }),
  body('shortDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('short_description').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 25000 }),
  body('icon').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('bannerImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('banner_image').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('videoUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('video_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('youtube_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('display_order').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const slugOrIdParamValidator = [
  param('idOrSlug').trim().notEmpty().isLength({ max: 220 }),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('status')
    .notEmpty()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
];

export const listAsrValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createAsrValidator,
  updateAsrValidator,
  idParamValidator,
  slugOrIdParamValidator,
  changeStatusValidator,
  listAsrValidator,
};
