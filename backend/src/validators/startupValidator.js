import { body, param, query } from 'express-validator';
import { STARTUP_STATUS, STARTUP_STAGE } from '../constants/index.js';

const statusValues = Object.values(STARTUP_STATUS);
const stageValues = Object.values(STARTUP_STAGE);

export const createStartupValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 2, max: 200 }),
  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),
  body('tagline').optional({ values: 'falsy' }).isLength({ max: 300 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 8000 }),
  body('image').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('category').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('stage').optional().isIn(stageValues),
  body('technology').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('projectUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('project_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('demoUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('demo_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('isFeatured').optional().isBoolean(),
  body('is_featured').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('display_order').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
];

export const updateStartupValidator = [
  param('id').isInt({ min: 1 }),
  body('title').optional().trim().notEmpty().isLength({ min: 2, max: 200 }),
  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),
  body('tagline').optional({ values: 'falsy' }).isLength({ max: 300 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 8000 }),
  body('image').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('category').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('stage').optional().isIn(stageValues),
  body('technology').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('projectUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('project_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('demoUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('demo_url').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('isFeatured').optional().isBoolean(),
  body('is_featured').optional().isBoolean(),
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
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('status').notEmpty().isIn(statusValues),
];

export const listStartupsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('stage').optional().isIn(stageValues),
  query('category').optional().isLength({ max: 100 }),
  query('featured').optional().isBoolean(),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createStartupValidator,
  updateStartupValidator,
  idParamValidator,
  slugParamValidator,
  changeStatusValidator,
  listStartupsValidator,
};
