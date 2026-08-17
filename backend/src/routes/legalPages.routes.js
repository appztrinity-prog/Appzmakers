import { Router } from 'express';
import {
  getPublicLegalPages,
  getPublicLegalPageBySlug,
} from '../controllers/legalPageController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  listLegalPagesValidator,
  slugParamValidator,
} from '../validators/legalPageValidator.js';

const router = Router();

router.get('/', listLegalPagesValidator, validate, getPublicLegalPages);
router.get('/:slug', slugParamValidator, validate, getPublicLegalPageBySlug);

export default router;
