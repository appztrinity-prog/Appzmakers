import { body } from 'express-validator';
import { isValidSriLankaMobile, SRI_LANKA_MOBILE_HELP } from '../utils/sriLankaPhone.js';

const optionalEmail = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address (e.g. name@example.com).')
    .normalizeEmail()
    .isLength({ max: 191 })
    .withMessage('Email must be at most 191 characters');

const optionalUrl = (field, max = 500) =>
  body(field)
    .optional({ values: 'falsy' })
    .isLength({ max })
    .withMessage(`${field} must be at most ${max} characters`)
    .custom((value) => {
      if (!value) return true;
      // Allow absolute URLs and relative site paths
      if (value.startsWith('/')) return true;
      try {
        // eslint-disable-next-line no-new
        new URL(value);
        return true;
      } catch {
        throw new Error(`${field} must be a valid URL`);
      }
    });

const optionalSriLankaMobile = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 10, max: 12 })
    .withMessage(`${field} must be 10 digits (07X) or 12 chars (+94 7X)`)
    .custom((value) => {
      if (!value || isValidSriLankaMobile(value)) return true;
      throw new Error(SRI_LANKA_MOBILE_HELP);
    });

/**
 * PUT /api/admin/settings validation
 */
export const updateSettingsValidator = [
  body('companyName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('companyName cannot be empty')
    .isLength({ min: 2, max: 150 })
    .withMessage('companyName must be between 2 and 150 characters'),

  body('companyTagline')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('companyTagline must be at most 255 characters'),

  body('companyShortDescription')
    .optional({ values: 'falsy' })
    .isLength({ max: 1000 })
    .withMessage('companyShortDescription must be at most 1000 characters'),

  body('companyDescription')
    .optional({ values: 'falsy' })
    .isLength({ max: 5000 })
    .withMessage('companyDescription must be at most 5000 characters'),

  body('whyChooseTagline')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('whyChooseTagline must be at most 255 characters'),

  body('whyChooseTitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('whyChooseTitle must be at most 255 characters'),

  body('whyChooseDescription')
    .optional({ values: 'falsy' })
    .isLength({ max: 5000 })
    .withMessage('whyChooseDescription must be at most 5000 characters'),

  body('whyChooseImage')
    .optional({ values: 'falsy' })
    .isLength({ max: 500 })
    .withMessage('whyChooseImage must be at most 500 characters'),

  body('whyChooseFeatures')
    .optional({ values: 'falsy' })
    .custom((val) => {
      if (!val) return true;
      if (Array.isArray(val) || typeof val === 'object') return true;
      if (typeof val === 'string') {
        try {
          JSON.parse(val);
          return true;
        } catch {
          throw new Error('whyChooseFeatures must be valid JSON');
        }
      }
      throw new Error('whyChooseFeatures format invalid');
    }),

  body('overviewTitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('overviewTitle must be at most 255 characters'),

  body('overviewSubtitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 5000 })
    .withMessage('overviewSubtitle must be at most 5000 characters'),

  body('missionTitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('missionTitle must be at most 255 characters'),

  body('missionContent')
    .optional({ values: 'falsy' })
    .isLength({ max: 5000 })
    .withMessage('missionContent must be at most 5000 characters'),

  body('missionPoints')
    .optional({ values: 'falsy' })
    .custom((val) => {
      if (!val) return true;
      if (Array.isArray(val)) return true;
      if (typeof val === 'string') {
        try {
          JSON.parse(val);
          return true;
        } catch {
          throw new Error('missionPoints must be valid JSON array');
        }
      }
      throw new Error('missionPoints must be an array');
    }),

  body('visionTitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('visionTitle must be at most 255 characters'),

  body('visionContent')
    .optional({ values: 'falsy' })
    .isLength({ max: 5000 })
    .withMessage('visionContent must be at most 5000 characters'),

  body('visionPoints')
    .optional({ values: 'falsy' })
    .custom((val) => {
      if (!val) return true;
      if (Array.isArray(val)) return true;
      if (typeof val === 'string') {
        try {
          JSON.parse(val);
          return true;
        } catch {
          throw new Error('visionPoints must be valid JSON array');
        }
      }
      throw new Error('visionPoints must be an array');
    }),

  body('valuesTitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('valuesTitle must be at most 255 characters'),

  body('valuesSubtitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 5000 })
    .withMessage('valuesSubtitle must be at most 5000 characters'),

  body('valuesItems')
    .optional({ values: 'falsy' })
    .custom((val) => {
      if (!val) return true;
      if (Array.isArray(val)) return true;
      if (typeof val === 'string') {
        try {
          JSON.parse(val);
          return true;
        } catch {
          throw new Error('valuesItems must be valid JSON array');
        }
      }
      throw new Error('valuesItems must be an array');
    }),

  body('journeyTitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('journeyTitle must be at most 255 characters'),

  body('journeySubtitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 5000 })
    .withMessage('journeySubtitle must be at most 5000 characters'),

  body('journeyItems')
    .optional({ values: 'falsy' })
    .custom((val) => {
      if (!val) return true;
      if (Array.isArray(val)) return true;
      if (typeof val === 'string') {
        try {
          JSON.parse(val);
          return true;
        } catch {
          throw new Error('journeyItems must be valid JSON array');
        }
      }
      throw new Error('journeyItems must be an array');
    }),

  body('pageBanners')
    .optional({ values: 'falsy' })
    .custom((val) => {
      if (!val) return true;
      if (typeof val === 'object' && !Array.isArray(val)) return true;
      if (typeof val === 'string') {
        try {
          const parsed = JSON.parse(val);
          if (typeof parsed === 'object' && !Array.isArray(parsed)) return true;
        } catch {
          throw new Error('pageBanners must be valid JSON object');
        }
      }
      throw new Error('pageBanners must be an object');
    }),

  optionalEmail('contactEmail'),
  optionalEmail('supportEmail'),
  optionalSriLankaMobile('phoneNumber'),
  optionalSriLankaMobile('whatsappNumber'),

  body('address')
    .optional({ values: 'falsy' })
    .isLength({ max: 500 })
    .withMessage('address must be at most 500 characters'),

  body('city')
    .optional({ values: 'falsy' })
    .isLength({ max: 100 })
    .withMessage('city must be at most 100 characters'),

  body('state')
    .optional({ values: 'falsy' })
    .isLength({ max: 100 })
    .withMessage('state must be at most 100 characters'),

  body('country')
    .optional({ values: 'falsy' })
    .isLength({ max: 100 })
    .withMessage('country must be at most 100 characters'),

  body('postalCode')
    .optional({ values: 'falsy' })
    .isLength({ max: 20 })
    .withMessage('postalCode must be at most 20 characters'),

  body('googleMapEmbed')
    .optional({ values: 'falsy' })
    .isLength({ max: 10000 })
    .withMessage('googleMapEmbed must be at most 10000 characters'),

  body('businessHours')
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      if (typeof value === 'object' && !Array.isArray(value)) return true;
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          if (typeof parsed === 'object' && !Array.isArray(parsed)) return true;
        } catch {
          /* fall through */
        }
      }
      throw new Error('businessHours must be a JSON object');
    }),

  optionalUrl('linkedin'),
  optionalUrl('facebook'),
  optionalUrl('instagram'),
  optionalUrl('youtube'),
  optionalUrl('tiktok'),
  optionalUrl('x'),
  optionalUrl('github'),
  optionalUrl('website'),
  optionalUrl('privacyPolicyUrl'),
  optionalUrl('termsUrl'),

  body('copyrightText')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('copyrightText must be at most 255 characters'),

  body('defaultMetaTitle')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('defaultMetaTitle must be at most 255 characters'),

  body('defaultMetaDescription')
    .optional({ values: 'falsy' })
    .isLength({ max: 500 })
    .withMessage('defaultMetaDescription must be at most 500 characters'),

  body('defaultMetaKeywords')
    .optional({ values: 'falsy' })
    .isLength({ max: 500 })
    .withMessage('defaultMetaKeywords must be at most 500 characters'),
];

export default {
  updateSettingsValidator,
};
