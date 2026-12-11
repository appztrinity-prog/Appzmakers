import { Router } from 'express';
import { getPublicPartner, getPublicPartners } from '../controllers/partnerController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { idParamValidator, listPartnersValidator } from '../validators/partnerValidator.js';

const router = Router();
router.get('/', listPartnersValidator, validate, getPublicPartners);
router.get('/:id', idParamValidator, validate, getPublicPartner);
export default router;
