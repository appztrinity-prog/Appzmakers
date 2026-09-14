import { Router } from 'express';
import {
  getAdminServiceCategories,
  createAdminServiceCategory,
  updateAdminServiceCategory,
  deleteAdminServiceCategory,
  changeAdminServiceCategoryStatus,
} from '../controllers/serviceCategoryController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { body, param } from 'express-validator';

const router = Router();
const adminOnly = [authenticate, authorizeAdminPanel];

const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

const createCategoryValidator = [
  body('name').trim().notEmpty().isLength({ max: 150 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 2000 }),
  body('icon').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('sortOrder').optional().isInt({ min: 0 }),
  body('isActive').optional().isBoolean(),
  body('status').optional().isIn(['active', 'inactive']),
];

const updateCategoryValidator = [
  ...idParamValidator,
  body('name').optional().trim().notEmpty().isLength({ max: 150 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 2000 }),
  body('icon').optional({ values: 'falsy' }).isLength({ max: 255 }),
  body('sortOrder').optional().isInt({ min: 0 }),
  body('isActive').optional().isBoolean(),
  body('status').optional().isIn(['active', 'inactive']),
];

const changeStatusValidator = [
  ...idParamValidator,
  body('status')
    .optional()
    .isIn(['active', 'inactive'])
    .withMessage('status must be active or inactive'),
  body('isActive').optional().isBoolean(),
  body().custom((_, { req }) => {
    if (req.body?.status === undefined && req.body?.isActive === undefined) {
      throw new Error('status or isActive is required');
    }
    return true;
  }),
];

router.get('/', ...adminOnly, getAdminServiceCategories);
router.post('/', ...adminOnly, createCategoryValidator, validate, createAdminServiceCategory);
router.put('/:id', ...adminOnly, updateCategoryValidator, validate, updateAdminServiceCategory);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteAdminServiceCategory);
router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeAdminServiceCategoryStatus
);

export default router;
