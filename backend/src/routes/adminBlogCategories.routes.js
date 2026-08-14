import { Router } from 'express';
import {
  createBlogCategory,
  updateBlogCategory,
  deleteBlogCategory,
  getBlogCategories,
  getBlogCategory,
} from '../controllers/blogCategoryController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createBlogCategoryValidator,
  updateBlogCategoryValidator,
  idParamValidator,
  listBlogCategoriesValidator,
} from '../validators/blogCategoryValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get(
  '/',
  ...adminOnly,
  listBlogCategoriesValidator,
  validate,
  getBlogCategories
);
router.post(
  '/',
  ...adminOnly,
  createBlogCategoryValidator,
  validate,
  createBlogCategory
);
router.get('/:id', ...adminOnly, idParamValidator, validate, getBlogCategory);
router.put(
  '/:id',
  ...adminOnly,
  updateBlogCategoryValidator,
  validate,
  updateBlogCategory
);
router.delete(
  '/:id',
  ...adminOnly,
  idParamValidator,
  validate,
  deleteBlogCategory
);

export default router;
