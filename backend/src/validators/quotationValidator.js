import { body, param, query } from 'express-validator';
import {
  QUOTATION_STATUS,
  QUOTATION_PRIORITY,
  PROJECT_CATEGORY,
  PREFERRED_CONTACT_METHOD,
} from '../constants/index.js';

const statusValues = Object.values(QUOTATION_STATUS);
const priorityValues = Object.values(QUOTATION_PRIORITY);
const categoryValues = Object.values(PROJECT_CATEGORY);
const contactMethods = Object.values(PREFERRED_CONTACT_METHOD);

export const submitQuotationValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 150 }),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address (e.g. name@example.com).')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .isLength({ min: 8, max: 30 })
    .withMessage('Please enter a valid phone number for your country.')
    .matches(/^\+[1-9]\d{6,29}$/)
    .withMessage('Please enter a valid international phone number (e.g. +94771234567).'),
  body('projectTitle')
    .trim()
    .notEmpty()
    .withMessage('Project title is required')
    .isLength({ min: 2, max: 255 }),
  body('projectDescription')
    .trim()
    .notEmpty()
    .withMessage('Project description is required')
    .isLength({ min: 10, max: 20000 }),
  body('preferredContactMethod')
    .notEmpty()
    .withMessage('Preferred contact method is required')
    .isIn(contactMethods),
  body('companyName').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('whatsappNumber').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('country').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('city').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('projectCategory').optional({ values: 'falsy' }).isIn(categoryValues),
  body('budget').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('currency').optional({ values: 'falsy' }).isLength({ max: 10 }),
  body('timeline').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('additionalNotes').optional({ values: 'falsy' }).isLength({ max: 10000 }),
  body('srsDocument').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('priority').optional().isIn(priorityValues),
];

export const quotationNumberParamValidator = [
  param('quotationNumber')
    .trim()
    .notEmpty()
    .matches(/^QT-\d{4}-\d{6}$/i)
    .withMessage('Invalid quotation number format'),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const updateQuotationValidator = [
  param('id').isInt({ min: 1 }),
  body('fullName').optional().trim().notEmpty().isLength({ min: 2, max: 150 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().trim().notEmpty().isLength({ max: 30 }),
  body('projectTitle').optional().trim().notEmpty().isLength({ max: 255 }),
  body('projectDescription').optional().trim().notEmpty().isLength({ min: 10 }),
  body('status').optional().isIn(statusValues),
  body('priority').optional().isIn(priorityValues),
  body('projectCategory').optional({ values: 'falsy' }).isIn(categoryValues),
  body('preferredContactMethod').optional().isIn(contactMethods),
  body('budget').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('estimatedCost').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('assignedTo').optional({ values: 'falsy' }).isInt({ min: 1 }),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('status')
    .notEmpty()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
];

export const changePriorityValidator = [
  param('id').isInt({ min: 1 }),
  body('priority')
    .notEmpty()
    .isIn(priorityValues)
    .withMessage(`priority must be one of: ${priorityValues.join(', ')}`),
];

export const assignValidator = [
  param('id').isInt({ min: 1 }),
  body('assignedTo')
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === '' || value === undefined) return true;
      const n = parseInt(value, 10);
      if (!n || n < 1) throw new Error('assignedTo must be a positive integer');
      return true;
    }),
];

export const sendEmailValidator = [
  param('id').isInt({ min: 1 }),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Email subject is required')
    .isLength({ min: 2, max: 255 }),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Email message is required')
    .isLength({ min: 2, max: 20000 }),
];

export const listQuotationsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('priority').optional().isIn(priorityValues),
  query('projectCategory').optional().isIn(categoryValues),
  query('assignedTo').optional().isInt({ min: 1 }),
  query('budgetMin').optional().isFloat({ min: 0 }),
  query('budgetMax').optional().isFloat({ min: 0 }),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  submitQuotationValidator,
  quotationNumberParamValidator,
  idParamValidator,
  updateQuotationValidator,
  changeStatusValidator,
  changePriorityValidator,
  assignValidator,
  sendEmailValidator,
  listQuotationsValidator,
};
