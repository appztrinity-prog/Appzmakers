import { body } from 'express-validator';

const optionalEmail = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .isEmail()
    .withMessage(`${field} must be a valid email`)
    .normalizeEmail()
    .isLength({ max: 191 })
    .withMessage(`${field} must be at most 191 characters`);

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

const optionalPhone = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .isLength({ min: 7, max: 30 })
    .withMessage(`${field} must be between 7 and 30 characters`)
    .matches(/^[+\d][\d\s\-()]*$/)
    .withMessage(`${field} must be a valid phone number`);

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

  body('companyDescription')
    .optional({ values: 'falsy' })
    .isLength({ max: 5000 })
    .withMessage('companyDescription must be at most 5000 characters'),

  optionalEmail('contactEmail'),
  optionalEmail('supportEmail'),
  optionalPhone('phoneNumber'),
  optionalPhone('whatsappNumber'),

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

  optionalUrl('facebook'),
  optionalUrl('instagram'),
  optionalUrl('linkedin'),
  optionalUrl('youtube'),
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
