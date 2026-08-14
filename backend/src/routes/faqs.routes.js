import { Router } from 'express';
import { getPublicFaqs } from '../controllers/faqController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { listFaqsValidator } from '../validators/faqValidator.js';

const router = Router();

router.get('/', listFaqsValidator, validate, getPublicFaqs);

export default router;
