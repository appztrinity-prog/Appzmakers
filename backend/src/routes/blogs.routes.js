import { Router } from 'express';
import {
  getPublicBlogs,
  getBlogBySlug,
} from '../controllers/blogController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  listBlogsValidator,
  slugParamValidator,
} from '../validators/blogValidator.js';

const router = Router();

/**
 * GET /api/blogs — published blogs only
 */
router.get('/', listBlogsValidator, validate, getPublicBlogs);

/**
 * GET /api/blogs/:slug — detail + related + view increment
 */
router.get('/:slug', slugParamValidator, validate, getBlogBySlug);

export default router;
