import { Router } from 'express';
import {
  getAdminServiceCategories,
  createAdminServiceCategory,
} from '../controllers/serviceCategoryController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { body } from 'express-validator';

const router = Router();
const adminOnly = [authenticate, authorizeAdminPanel];

const createCategoryValidator = [
  body('name').trim().notEmpty().isLength({ max: 150 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 2000 }),
  body('icon').optional({ values: 'falsy' }).isLength({ max: 255 }),
];

router.get('/', ...adminOnly, getAdminServiceCategories);
router.post('/', ...adminOnly, createCategoryValidator, validate, createAdminServiceCategory);

export default router;
