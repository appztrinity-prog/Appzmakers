import { body, param, query } from 'express-validator';
import {
  NEWSLETTER_CAMPAIGN_STATUS,
  NEWSLETTER_EMAIL_TEMPLATE,
} from '../constants/index.js';

const statusValues = Object.values(NEWSLETTER_CAMPAIGN_STATUS);
const templateValues = Object.values(NEWSLETTER_EMAIL_TEMPLATE);

export const createCampaignValidator = [
  body('campaignName')
    .trim()
    .notEmpty()
    .withMessage('Campaign name is required')
    .isLength({ min: 2, max: 255 }),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 2, max: 255 }),
  body('emailTemplate')
    .optional()
    .isIn(templateValues)
    .withMessage(`emailTemplate must be one of: ${templateValues.join(', ')}`),
  body('emailContent')
    .optional({ values: 'falsy' })
    .isLength({ max: 200000 }),
  body('status')
    .optional()
    .isIn([
      NEWSLETTER_CAMPAIGN_STATUS.DRAFT,
      NEWSLETTER_CAMPAIGN_STATUS.SCHEDULED,
      NEWSLETTER_CAMPAIGN_STATUS.CANCELLED,
    ]),
  body('scheduledAt').optional({ values: 'falsy' }).isISO8601(),
];

export const updateCampaignValidator = [
  param('id').isInt({ min: 1 }),
  body('campaignName')
    .optional()
    .trim()
    .notEmpty()
    .isLength({ min: 2, max: 255 }),
  body('subject').optional().trim().notEmpty().isLength({ min: 2, max: 255 }),
  body('emailTemplate').optional().isIn(templateValues),
  body('emailContent').optional().isLength({ max: 200000 }),
  body('status')
    .optional()
    .isIn([
      NEWSLETTER_CAMPAIGN_STATUS.DRAFT,
      NEWSLETTER_CAMPAIGN_STATUS.SCHEDULED,
      NEWSLETTER_CAMPAIGN_STATUS.CANCELLED,
    ]),
  body('scheduledAt').optional({ values: 'null' }).isISO8601(),
];

export const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

export const scheduleCampaignValidator = [
  param('id').isInt({ min: 1 }),
  body('scheduledAt')
    .notEmpty()
    .withMessage('scheduledAt is required')
    .isISO8601()
    .withMessage('scheduledAt must be a valid ISO date'),
];

export const sendCampaignValidator = [
  param('id').isInt({ min: 1 }),
  body('country').optional({ values: 'falsy' }).isLength({ max: 100 }),
  body('preferredLanguage')
    .optional({ values: 'falsy' })
    .isLength({ max: 50 }),
  body('language').optional({ values: 'falsy' }).isLength({ max: 50 }),
  body('source').optional({ values: 'falsy' }).isString(),
];

export const listCampaignsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isLength({ max: 200 }),
  query('status').optional().isIn(statusValues),
  query('sort').optional().isIn(['newest', 'oldest']),
];

export default {
  createCampaignValidator,
  updateCampaignValidator,
  idParamValidator,
  scheduleCampaignValidator,
  sendCampaignValidator,
  listCampaignsValidator,
};
