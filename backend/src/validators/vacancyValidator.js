import { body, param, query } from 'express-validator';
import {
  VACANCY_STATUS,
  VACANCY_EMPLOYMENT_TYPE,
  VACANCY_WORK_MODE,
  VACANCY_SALARY_TYPE,
} from '../constants/index.js';
import { shortDescriptionWordLimit } from './textValidators.js';

const statusValues = Object.values(VACANCY_STATUS);
const employmentValues = Object.values(VACANCY_EMPLOYMENT_TYPE);
const workModeValues = Object.values(VACANCY_WORK_MODE);
const salaryTypeValues = Object.values(VACANCY_SALARY_TYPE);

const optionalJsonArray = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .custom((value) => {
      if (Array.isArray(value)) return true;
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed)) return true;
        } catch {
          return true; // comma-separated allowed in service
        }
        return true;
      }
      throw new Error(`${field} must be an array`);
    });

export const createVacancyValidator = [
  body('jobTitle')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ min: 2, max: 255 }),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required')
    .isLength({ min: 2, max: 100 }),
  body('employmentType')
    .notEmpty()
    .withMessage('Employment type is required')
    .isIn(employmentValues)
    .withMessage(`employmentType must be one of: ${employmentValues.join(', ')}`),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required')
    .isLength({ min: 2, max: 150 }),
  body('experienceRequired')
    .trim()
    .notEmpty()
    .withMessage('Experience required is required')
    .isLength({ max: 100 }),
  body('applicationDeadline')
    .notEmpty()
    .withMessage('Application deadline is required')
    .isISO8601()
    .withMessage('applicationDeadline must be a valid date (YYYY-MM-DD)'),
  body('status').optional().isIn(statusValues),
  body('workMode').optional().isIn(workModeValues),
  body('salaryType').optional().isIn(salaryTypeValues),
  body('experienceLevel').optional({ values: 'falsy' }).isLength({ max: 50 }),
  body('education').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('vacancyCount').optional().isInt({ min: 1 }),
  body('minimumSalary').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('maximumSalary').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('currency').optional({ values: 'falsy' }).isLength({ max: 10 }),
  body('shortDescription')
    .optional({ values: 'falsy' })
    .custom(shortDescriptionWordLimit({ optional: true })),
  body('jobDescription').optional({ values: 'falsy' }).isString(),
  body('joiningDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('joiningDate must be a valid date (YYYY-MM-DD)'),
  body('slug').optional({ values: 'falsy' }).isLength({ max: 191 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('isFeatured').optional().isBoolean(),
  body('seoTitle').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('seoDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoKeywords').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('canonicalUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  optionalJsonArray('responsibilities'),
  optionalJsonArray('requirements'),
  optionalJsonArray('benefits'),
  optionalJsonArray('skills'),
  optionalJsonArray('technologies'),
];

export const updateVacancyValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('jobTitle').optional().trim().notEmpty().isLength({ min: 2, max: 255 }),
  body('department').optional().trim().notEmpty().isLength({ min: 2, max: 100 }),
  body('employmentType').optional().isIn(employmentValues),
  body('location').optional().trim().notEmpty().isLength({ min: 2, max: 150 }),
  body('experienceRequired')
    .optional()
    .trim()
    .notEmpty()
    .isLength({ max: 100 }),
  body('applicationDeadline').optional().isISO8601(),
  body('status').optional().isIn(statusValues),
  body('workMode').optional().isIn(workModeValues),
  body('salaryType').optional().isIn(salaryTypeValues),
  body('vacancyCount').optional().isInt({ min: 1 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('isFeatured').optional().isBoolean(),
  body('joiningDate').optional({ values: 'falsy' }).isISO8601(),
  optionalJsonArray('responsibilities'),
  optionalJsonArray('requirements'),
  optionalJsonArray('benefits'),
  optionalJsonArray('skills'),
  optionalJsonArray('technologies'),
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

export const featuredValidator = [
  param('id').isInt({ min: 1 }),
  body('isFeatured').optional().isBoolean(),
];

export const reorderValidator = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('items must be a non-empty array'),
  body('items.*.id').isInt({ min: 1 }),
  body('items.*.displayOrder').isInt({ min: 0 }),
];

export const listVacanciesValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('department').optional().isLength({ max: 100 }),
  query('employmentType').optional().isIn(employmentValues),
  query('experienceLevel').optional().isLength({ max: 50 }),
  query('location').optional().isLength({ max: 150 }),
  query('workMode').optional().isIn(workModeValues),
  query('remote').optional().isIn(['true', 'false', '1', '0']),
  query('skill').optional().isLength({ max: 100 }),
  query('technology').optional().isLength({ max: 100 }),
  query('isFeatured').optional().isIn(['true', 'false', '1', '0']),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createVacancyValidator,
  updateVacancyValidator,
  idParamValidator,
  slugParamValidator,
  changeStatusValidator,
  featuredValidator,
  reorderValidator,
  listVacanciesValidator,
};
