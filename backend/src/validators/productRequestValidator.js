import { body, param, query } from 'express-validator';
import {
  PRODUCT_REQUEST_TYPE,
  PRODUCT_REQUEST_STATUS,
  EMAIL_OTP_PURPOSE,
} from '../constants/index.js';

const emailField = body('email')
  .trim()
  .isEmail()
  .withMessage('Valid email is required')
  .normalizeEmail();

const purposeField = body('purpose')
  .trim()
  .notEmpty()
  .withMessage('Purpose is required')
  .custom((value) => {
    const allowed = [
      ...Object.values(EMAIL_OTP_PURPOSE),
      ...Object.values(PRODUCT_REQUEST_TYPE),
    ];
    if (!allowed.includes(value)) {
      throw new Error('Invalid purpose');
    }
    return true;
  });

export const sendProductRequestOtpValidator = [emailField, purposeField];

export const verifyProductRequestOtpValidator = [
  emailField,
  purposeField,
  body('otp')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Enter the 6-digit verification code'),
];

export const submitProductRequestValidator = [
  body('requestType')
    .optional()
    .isIn(Object.values(PRODUCT_REQUEST_TYPE))
    .withMessage('Invalid request type'),
  body('type')
    .optional()
    .isIn(Object.values(PRODUCT_REQUEST_TYPE))
    .withMessage('Invalid request type'),
  body()
    .custom((_, { req }) => {
      const t = req.body.requestType || req.body.type;
      if (!t) throw new Error('Request type is required');
      return true;
    }),
  body('productId').isInt({ min: 1 }).withMessage('Product is required'),
  body('country')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Country is required'),
  body('fullName').trim().isLength({ min: 2, max: 150 }).withMessage('Name is required'),
  emailField,
  body('phone').trim().isLength({ min: 5, max: 30 }).withMessage('Contact number is required'),
  body('companyDetails')
    .trim()
    .isLength({ min: 2, max: 5000 })
    .withMessage('Company details are required'),
  body('address')
    .trim()
    .isLength({ min: 5, max: 5000 })
    .withMessage('Address is required'),
  body('emailVerificationToken')
    .trim()
    .notEmpty()
    .withMessage('Email verification is required'),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('Invalid id'),
];

export const changeProductRequestStatusValidator = [
  ...idParamValidator,
  body('status')
    .isIn(Object.values(PRODUCT_REQUEST_STATUS))
    .withMessage('Invalid status'),
];

export const listProductRequestsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(Object.values(PRODUCT_REQUEST_STATUS)),
  query('requestType').optional().isIn(Object.values(PRODUCT_REQUEST_TYPE)),
  query('type').optional().isIn(Object.values(PRODUCT_REQUEST_TYPE)),
];
