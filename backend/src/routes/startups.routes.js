import { Router } from 'express';
import { getPublicStartups, getPublicStartupBySlug } from '../controllers/startupController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { listStartupsValidator, slugParamValidator } from '../validators/startupValidator.js';

const router = Router();

router.get('/', listStartupsValidator, validate, getPublicStartups);
router.get('/:slug', slugParamValidator, validate, getPublicStartupBySlug);

export default router;
