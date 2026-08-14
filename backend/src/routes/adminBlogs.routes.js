import { Router } from 'express';
import {
  createBlog,
  updateBlog,
  deleteBlog,
  getBlog,
  getBlogs,
  changeStatus,
  toggleFeatured,
} from '../controllers/blogController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createBlogValidator,
  updateBlogValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  listBlogsValidator,
} from '../validators/blogValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get('/', ...adminOnly, listBlogsValidator, validate, getBlogs);
router.post('/', ...adminOnly, createBlogValidator, validate, createBlog);
router.get('/:id', ...adminOnly, idParamValidator, validate, getBlog);
router.put('/:id', ...adminOnly, updateBlogValidator, validate, updateBlog);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteBlog);
router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);
router.patch(
  '/:id/featured',
  ...adminOnly,
  featuredValidator,
  validate,
  toggleFeatured
);

export default router;
