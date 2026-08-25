import { body, param, query } from 'express-validator';
import { TESTIMONIAL_STATUS, TESTIMONIAL_TYPE } from '../constants/index.js';

const statusValues = Object.values(TESTIMONIAL_STATUS);
const typeValues = Object.values(TESTIMONIAL_TYPE);

const isEmployeePayload = (req) => {
  const type = req.body?.testimonialType || req.body?.type;
  return type === TESTIMONIAL_TYPE.EMPLOYEE || type === 'employee';
};

export const createTestimonialValidator = [
  body('clientName')
    .trim()
    .notEmpty()
    .withMessage('Client name is required')
    .isLength({ min: 2, max: 150 }),
  body('companyName')
    .if((_, { req }) => !isEmployeePayload(req))
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ min: 2, max: 150 }),
  body('testimonial')
    .trim()
    .notEmpty()
    .withMessage('Testimonial is required')
    .isLength({ min: 10 }),
  body('rating')
    .if((_, { req }) => !isEmployeePayload(req))
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('rating')
    .if(isEmployeePayload)
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 5 }),
  body('testimonialType').optional().isIn(typeValues),
  body('type').optional().isIn(typeValues),
  body('experience')
    .optional({ values: 'falsy' })
    .matches(/^[0-9]+$/)
    .withMessage('Experience must be a valid non-negative integer')
    .isInt({ min: 0 })
    .withMessage('Experience cannot be negative'),
  body('status').optional().isIn(statusValues),
  body('designation').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('companyLogo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('clientPhoto').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('email').optional({ values: 'falsy' }).isEmail(),
  body('phone').optional({ values: 'falsy' }).isLength({ max: 30 }),
  body('country').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('projectName').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('title').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('videoUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('linkedinUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('websiteUrl').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('serviceId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('caseStudyId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('isFeatured').optional().isBoolean(),
  body('isVerified').optional().isBoolean(),
  body('seoTitle').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('seoDescription').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('seoKeywords').optional({ values: 'falsy' }).isLength({ max: 500 }),
];

export const updateTestimonialValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('clientName').optional().trim().notEmpty().isLength({ min: 2, max: 150 }),
  body('companyName')
    .optional()
    .trim()
    .notEmpty()
    .isLength({ min: 2, max: 150 }),
  body('testimonial').optional().trim().notEmpty().isLength({ min: 10 }),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('status').optional().isIn(statusValues),
  body('serviceId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('caseStudyId').optional({ values: 'falsy' }).isInt({ min: 1 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('testimonialType').optional().isIn(typeValues),
  body('type').optional().isIn(typeValues),
  body('experience')
    .optional({ values: 'falsy' })
    .matches(/^[0-9]+$/)
    .withMessage('Experience must be a valid non-negative integer')
    .isInt({ min: 0 })
    .withMessage('Experience cannot be negative'),
  body('isFeatured').optional().isBoolean(),
  body('isVerified').optional().isBoolean(),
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

export const featuredValidator = [
  param('id').isInt({ min: 1 }),
  body('isFeatured').optional().isBoolean(),
];

export const verifyValidator = [
  param('id').isInt({ min: 1 }),
  body('isVerified').optional().isBoolean(),
];

export const reorderValidator = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('items must be a non-empty array'),
  body('items.*.id').isInt({ min: 1 }),
  body('items.*.displayOrder').isInt({ min: 0 }),
];

export const listTestimonialsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(statusValues),
  query('rating').optional().isInt({ min: 1, max: 5 }),
  query('isFeatured').optional().isIn(['true', 'false', '1', '0']),
  query('isVerified').optional().isIn(['true', 'false', '1', '0']),
  query('serviceId').optional().isInt({ min: 1 }),
  query('caseStudyId').optional().isInt({ min: 1 }),
  query('country').optional().isLength({ max: 100 }),
  query('testimonialType').optional().isIn(typeValues),
  query('type').optional().isIn(typeValues),
  query('search').optional().isLength({ max: 200 }),
  query('sort').optional().isString(),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createTestimonialValidator,
  updateTestimonialValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  verifyValidator,
  reorderValidator,
  listTestimonialsValidator,
};
