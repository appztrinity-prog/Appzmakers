import { Router } from 'express';
import { getPublicAsr, getPublicAsrList } from '../controllers/socialResponsibilityController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { slugOrIdParamValidator, listAsrValidator } from '../validators/socialResponsibilityValidator.js';

const router = Router();
router.get('/', listAsrValidator, validate, getPublicAsrList);
router.get('/:idOrSlug', slugOrIdParamValidator, validate, getPublicAsr);
export default router;
