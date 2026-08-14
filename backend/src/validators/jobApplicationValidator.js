import { body, param, query } from 'express-validator';
import {
  APPLICATION_STATUS,
  INTERVIEW_MODE,
  APPLICANT_GENDER,
} from '../constants/index.js';

const statusValues = Object.values(APPLICATION_STATUS);
const interviewModes = Object.values(INTERVIEW_MODE);
const genderValues = Object.values(APPLICANT_GENDER);

const optionalJsonArray = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .custom((value) => {
      if (Array.isArray(value)) return true;
      if (typeof value === 'string') return true;
      throw new Error(`${field} must be an array`);
    });

export const applyValidator = [
  body('vacancyId')
    .notEmpty()
    .withMessage('Vacancy is required')
    .isInt({ min: 1 })
    .withMessage('vacancyId must be a positive integer'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 1, max: 100 }),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 1, max: 100 }),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .isLength({ min: 5, max: 30 }),
  body('resumeUrl')
    .optional({ values: 'falsy' })
    .isLength({ max: 500 })
    .withMessage('resumeUrl is too long'),
  body('dateOfBirth').optional({ values: 'falsy' }).isISO8601(),
  body('gender').optional({ values: 'falsy' }).isIn(genderValues),
  body('experienceYears').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('expectedSalary').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('currency').optional({ values: 'falsy' }).isLength({ max: 10 }),
  body('coverLetter').optional({ values: 'falsy' }).isString(),
  body('portfolioUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('githubUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('linkedinUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('websiteUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  optionalJsonArray('skills'),
  optionalJsonArray('technologies'),
  optionalJsonArray('languages'),
];

export const applicationNumberParamValidator = [
  param('applicationNumber')
    .trim()
    .notEmpty()
    .matches(/^APP-\d{4}-\d{6}$/i)
    .withMessage('Invalid application number format'),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const updateApplicationValidator = [
  param('id').isInt({ min: 1 }),
  body('firstName').optional().trim().notEmpty().isLength({ max: 100 }),
  body('lastName').optional().trim().notEmpty().isLength({ max: 100 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().trim().notEmpty().isLength({ max: 30 }),
  body('status').optional().isIn(statusValues),
  body('gender').optional({ values: 'falsy' }).isIn(genderValues),
  body('interviewMode').optional({ values: 'falsy' }).isIn(interviewModes),
  body('experienceYears').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('expectedSalary').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  optionalJsonArray('skills'),
  optionalJsonArray('technologies'),
  optionalJsonArray('languages'),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('status')
    .notEmpty()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
  body('rejectionReason').optional({ values: 'falsy' }).isString(),
  body('adminRemarks').optional({ values: 'falsy' }).isString(),
];

export const interviewValidator = [
  param('id').isInt({ min: 1 }),
  body('interviewDate')
    .notEmpty()
    .withMessage('Interview date is required')
    .isISO8601()
    .withMessage('interviewDate must be a valid datetime'),
  body('interviewMode').optional().isIn(interviewModes),
  body('meetingLink').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('interviewLocation').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('interviewer').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('interviewerNotes').optional({ values: 'falsy' }).isString(),
];

export const remarksValidator = [
  param('id').isInt({ min: 1 }),
  body('adminRemarks').optional({ values: 'falsy' }).isString(),
  body('interviewerNotes').optional({ values: 'falsy' }).isString(),
  body('rejectionReason').optional({ values: 'falsy' }).isString(),
];

export const listApplicationsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('vacancyId').optional().isInt({ min: 1 }),
  query('experienceMin').optional().isFloat({ min: 0 }),
  query('experienceMax').optional().isFloat({ min: 0 }),
  query('location').optional().isLength({ max: 150 }),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601(),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  applyValidator,
  applicationNumberParamValidator,
  idParamValidator,
  updateApplicationValidator,
  changeStatusValidator,
  interviewValidator,
  remarksValidator,
  listApplicationsValidator,
};
