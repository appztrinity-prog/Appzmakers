import { body, param, query } from 'express-validator';
import {
  ENQUIRY_STATUS,
  ENQUIRY_PRIORITY,
  ENQUIRY_SOURCE,
  PREFERRED_CONTACT_METHOD,
} from '../constants/index.js';

const statusValues = Object.values(ENQUIRY_STATUS);
const priorityValues = Object.values(ENQUIRY_PRIORITY);
const sourceValues = Object.values(ENQUIRY_SOURCE);
const contactMethods = Object.values(PREFERRED_CONTACT_METHOD);

export const submitEnquiryValidator = [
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
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 2, max: 255 }),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 5, max: 10000 }),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ max: 30 }),
  body('companyName').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('country').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('serviceId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('attachmentUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('preferredContactMethod').optional().isIn(contactMethods),
  body('source').optional().isIn(sourceValues),
  body('priority').optional().isIn(priorityValues),
];

export const enquiryNumberParamValidator = [
  param('enquiryNumber')
    .trim()
    .notEmpty()
    .matches(/^ENQ-\d{4}-\d{6}$/i)
    .withMessage('Invalid enquiry number format'),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const updateEnquiryValidator = [
  param('id').isInt({ min: 1 }),
  body('fullName').optional().trim().notEmpty().isLength({ min: 2, max: 150 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('subject').optional().trim().notEmpty().isLength({ min: 2, max: 255 }),
  body('message').optional().trim().notEmpty().isLength({ min: 5 }),
  body('status').optional().isIn(statusValues),
  body('priority').optional().isIn(priorityValues),
  body('source').optional().isIn(sourceValues),
  body('assignedTo').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('serviceId').optional({ values: 'falsy' }).isInt({ min: 1 }),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('status')
    .notEmpty()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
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

export const replyValidator = [
  param('id').isInt({ min: 1 }),
  body('reply')
    .optional()
    .trim()
    .isLength({ min: 2, max: 10000 }),
  body('adminReply')
    .optional()
    .trim()
    .isLength({ min: 2, max: 10000 }),
  body('message')
    .optional()
    .trim()
    .isLength({ min: 2, max: 10000 }),
  body().custom((_, { req }) => {
    const text = req.body.reply || req.body.adminReply || req.body.message;
    if (!text || !String(text).trim()) {
      throw new Error('Reply message is required');
    }
    return true;
  }),
];

export const listEnquiriesValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('priority').optional().isIn(priorityValues),
  query('source').optional().isIn(sourceValues),
  query('assignedTo').optional().isInt({ min: 1 }),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601(),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  submitEnquiryValidator,
  enquiryNumberParamValidator,
  idParamValidator,
  updateEnquiryValidator,
  changeStatusValidator,
  assignValidator,
  replyValidator,
  listEnquiriesValidator,
};
