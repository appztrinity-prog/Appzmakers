import { Router } from 'express';
import { getPublicPartners } from '../controllers/partnerController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { listPartnersValidator } from '../validators/partnerValidator.js';

const router = Router();
router.get('/', listPartnersValidator, validate, getPublicPartners);
export default router;
