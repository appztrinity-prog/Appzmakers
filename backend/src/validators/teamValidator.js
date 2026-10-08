import { body, param, query } from 'express-validator';
import { TEAM_STATUS, TEAM_SECTION } from '../constants/index.js';

const statusValues = Object.values(TEAM_STATUS);
const sectionValues = Object.values(TEAM_SECTION);

const optionalIdArray = (field) =>
  body(field)
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      if (Array.isArray(value)) {
        return value.every((v) => Number.isInteger(Number(v)) && Number(v) > 0);
      }
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed)) {
            return parsed.every((v) => Number.isInteger(Number(v)) && Number(v) > 0);
          }
        } catch {
          return value
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .every((v) => Number.isInteger(Number(v)) && Number(v) > 0);
        }
      }
      throw new Error(`${field} must be an array of positive integers`);
    });

const optionalMembers = body('members')
  .optional({ values: 'null' })
  .custom((value) => {
    if (value === null || value === undefined || value === '') return true;
    if (!Array.isArray(value)) {
      throw new Error('members must be an array');
    }
    for (const m of value) {
      const name = String(m?.name || m?.fullName || '').trim();
      const position = String(m?.position || m?.designation || '').trim();
      if (!name || !position) {
        throw new Error('Each member needs name and position');
      }
    }
    return true;
  });

const optionalRecordArray = (field) =>
  body(field)
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      if (!Array.isArray(value)) throw new Error(`${field} must be an array`);
      return value.every((item) => item && typeof item === 'object' && !Array.isArray(item));
    });

const mentorProfileValidators = [
  body('email').optional({ values: 'null' }).isLength({ max: 191 }),
  body('phone')
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      const phone = String(value).trim();
      if (phone.length > 30) throw new Error('Phone number is too long');
      if (!/^\+[1-9]\d{6,29}$/.test(phone)) {
        throw new Error('Phone must be a valid international number (digits only, with country code)');
      }
      return true;
    }),
  body('location').optional({ values: 'null' }).isLength({ max: 255 }),
  body('website').optional({ values: 'null' }).isLength({ max: 500 }),
  body('linkedin').optional({ values: 'null' }).isLength({ max: 500 }),
  body('twitter').optional({ values: 'null' }).isLength({ max: 500 }),
  body('facebook').optional({ values: 'null' }).isLength({ max: 500 }),
  body('instagram').optional({ values: 'null' }).isLength({ max: 500 }),
  body('youtube').optional({ values: 'null' }).isLength({ max: 500 }),
  optionalRecordArray('education'),
  optionalRecordArray('achievements'),
];

const optionalJsonArray = (field) =>
  body(field)
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      if (Array.isArray(value)) {
        return value.every((v) => typeof v === 'string' || typeof v === 'number');
      }
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed)) return true;
        } catch {
          return true; // comma-separated strings accepted server-side
        }
      }
      throw new Error(`${field} must be an array`);
    });

export const createTeamValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Team name is required')
    .isLength({ min: 2, max: 150 }),
  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),
  body('logo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('leadName').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('leadPosition').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('leadImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 5000 }),
  optionalJsonArray('mentorshipTopics'),
  ...mentorProfileValidators,
  body('section')
    .optional()
    .isIn(sectionValues)
    .withMessage(`section must be one of: ${sectionValues.join(', ')}`),
  body('leadershipRole')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 150 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('status')
    .optional()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
  optionalMembers,
  optionalIdArray('caseStudyIds'),
  optionalIdArray('serviceIds'),
];

export const updateTeamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Team name cannot be empty')
    .isLength({ min: 2, max: 150 }),
  body('slug')
    .optional({ values: 'falsy' })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  body('logo').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('leadName').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('leadPosition').optional({ values: 'falsy' }).isLength({ max: 150 }),
  body('leadImage').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 5000 }),
  optionalJsonArray('mentorshipTopics'),
  ...mentorProfileValidators,
  body('section')
    .optional()
    .isIn(sectionValues)
    .withMessage(`section must be one of: ${sectionValues.join(', ')}`),
  body('leadershipRole')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 150 }),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('status').optional().isIn(statusValues),
  optionalMembers,
  optionalIdArray('caseStudyIds'),
  optionalIdArray('serviceIds'),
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

export const listTeamsValidator = [
  query('page').optional({ values: 'falsy' }).isInt({ min: 1 }),
  query('limit').optional({ values: 'falsy' }).isInt({ min: 1, max: 100 }),
  query('status').optional({ values: 'falsy' }).isIn(statusValues),
  query('section').optional({ values: 'falsy' }).isIn(sectionValues),
  query('search').optional({ values: 'falsy' }).isLength({ max: 200 }),
  query('sort').optional({ values: 'falsy' }).isString(),
  query('order').optional({ values: 'falsy' }).isIn(['ASC', 'DESC', 'asc', 'desc']),
];

export default {
  createTeamValidator,
  updateTeamValidator,
  idParamValidator,
  changeStatusValidator,
  listTeamsValidator,
};
