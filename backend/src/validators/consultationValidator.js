import { body, param, query } from 'express-validator';
import {
  MEETING_PLATFORM,
  CONSULTATION_STATUS,
} from '../constants/index.js';

const platformValues = Object.values(MEETING_PLATFORM);
const statusValues = Object.values(CONSULTATION_STATUS);

export const submitConsultationValidator = [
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
  body('countryId')
    .notEmpty()
    .withMessage('Country is required')
    .isInt({ min: 1 }),
  body('preferredDate')
    .notEmpty()
    .withMessage('Preferred date is required')
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage('preferredDate must be YYYY-MM-DD'),
  body('preferredTime')
    .trim()
    .notEmpty()
    .withMessage('Preferred time is required')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('preferredTime must be HH:mm'),
  body('meetingPlatform')
    .optional()
    .isIn(platformValues)
    .withMessage(`meetingPlatform must be one of: ${platformValues.join(', ')}`),
  body('companyName').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('preferredLanguage').optional({ values: 'falsy' }).isLength({ max: 50 }),
  body('projectType').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('customerTimezone').optional({ values: 'falsy' }).isLength({ max: 64 }),
  body('meetingDuration').optional().isInt({ min: 15, max: 240 }),
  body('budget').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('currency').optional({ values: 'falsy' }).isLength({ max: 10 }),
  body('projectDescription')
    .optional({ values: 'falsy' })
    .isLength({ max: 20000 }),
  body('additionalNotes').optional({ values: 'falsy' }).isLength({ max: 10000 }),
  body('managerId').optional({ values: 'falsy' }).isInt({ min: 1 }),
];

export const bookingNumberParamValidator = [
  param('bookingNumber')
    .trim()
    .notEmpty()
    .matches(/^CONS-\d{4}-\d{6}$/i)
    .withMessage('Invalid booking number format'),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const updateConsultationValidator = [
  param('id').isInt({ min: 1 }),
  body('fullName').optional().trim().notEmpty().isLength({ min: 2, max: 150 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().trim().notEmpty().isLength({ max: 30 }),
  body('countryId').optional().isInt({ min: 1 }),
  body('managerId').optional({ values: 'null' }).isInt({ min: 1 }),
  body('meetingPlatform').optional().isIn(platformValues),
  body('status').optional().isIn(statusValues),
  body('preferredDate')
    .optional()
    .isISO8601({ strict: true, strictSeparator: true }),
  body('preferredTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/),
  body('budget').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('meetingDuration').optional().isInt({ min: 15, max: 240 }),
];

export const changeStatusValidator = [
  param('id').isInt({ min: 1 }),
  body('status')
    .notEmpty()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
];

export const assignManagerValidator = [
  param('id').isInt({ min: 1 }),
  body('managerId')
    .notEmpty()
    .withMessage('managerId is required')
    .isInt({ min: 1 }),
];

export const sendEmailValidator = [
  param('id').isInt({ min: 1 }),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Email subject is required')
    .isLength({ max: 255 }),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Email message is required')
    .isLength({ max: 20000 }),
];

export const listConsultationsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('countryId').optional().isInt({ min: 1 }),
  query('managerId').optional().isInt({ min: 1 }),
  query('status').optional().isIn(statusValues),
  query('meetingPlatform').optional().isIn(platformValues),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601(),
  query('sort').optional().isIn(['newest', 'oldest', 'date']),
];

export default {
  submitConsultationValidator,
  bookingNumberParamValidator,
  idParamValidator,
  updateConsultationValidator,
  changeStatusValidator,
  assignManagerValidator,
  sendEmailValidator,
  listConsultationsValidator,
};
