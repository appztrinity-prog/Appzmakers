import { Router } from 'express';
import {
  getPublicServiceCatalog,
  getPublicServiceCategory,
} from '../controllers/serviceCategoryController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { param } from 'express-validator';

const router = Router();

router.get('/', getPublicServiceCatalog);
router.get(
  '/:slug',
  param('slug').matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  validate,
  getPublicServiceCategory
);

export default router;
