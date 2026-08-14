import { body, param, query } from 'express-validator';
import { TEAM_STATUS } from '../constants/index.js';

const statusValues = Object.values(TEAM_STATUS);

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

export const createTeamMemberValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 150 }),
  body('designation')
    .trim()
    .notEmpty()
    .withMessage('Designation is required')
    .isLength({ min: 2, max: 150 }),
  body('teamId')
    .notEmpty()
    .withMessage('Department (teamId) is required')
    .isInt({ min: 1 })
    .withMessage('teamId must be a positive integer'),
  body('bio').optional({ values: 'falsy' }).isLength({ max: 10000 }),
  body('profileImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('coverImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('email')
    .optional({ values: 'falsy' })
    .isEmail()
    .withMessage('email must be valid'),
  body('phone').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('linkedin').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('github').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('portfolio').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('experienceYears')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0, max: 80 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('isFeatured').optional().isBoolean(),
  body('status').optional().isIn(statusValues),
  body('caseStudyIds')
    .optional()
    .isArray()
    .withMessage('caseStudyIds must be an array'),
  body('caseStudyIds.*')
    .optional()
    .isInt({ min: 1 })
    .withMessage('each caseStudyId must be a positive integer'),
  optionalJsonArray('skills'),
  optionalJsonArray('technologies'),
  optionalJsonArray('achievements'),
];

export const updateTeamMemberValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('fullName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Full name cannot be empty')
    .isLength({ min: 2, max: 150 }),
  body('designation')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Designation cannot be empty')
    .isLength({ min: 2, max: 150 }),
  body('teamId').optional().isInt({ min: 1 }),
  body('bio').optional({ values: 'falsy' }).isLength({ max: 10000 }),
  body('profileImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('coverImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('email').optional({ values: 'falsy' }).isEmail(),
  body('phone').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('linkedin').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('github').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('portfolio').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('experienceYears')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0, max: 80 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('isFeatured').optional().isBoolean(),
  body('status').optional().isIn(statusValues),
  body('caseStudyIds').optional().isArray(),
  body('caseStudyIds.*').optional().isInt({ min: 1 }),
  optionalJsonArray('skills'),
  optionalJsonArray('technologies'),
  optionalJsonArray('achievements'),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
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
  body('isFeatured').optional().isBoolean(),
];

export const listTeamMembersValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('isFeatured').optional().isIn(['true', 'false', '1', '0']),
  query('teamId').optional().isInt({ min: 1 }),
  query('department').optional().isLength({ max: 150 }),
  query('skill').optional().isLength({ max: 100 }),
  query('technology').optional().isLength({ max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createTeamMemberValidator,
  updateTeamMemberValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  listTeamMembersValidator,
};
