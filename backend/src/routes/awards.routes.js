import { Router } from 'express';
import { getPublicAward, getPublicAwards } from '../controllers/awardController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { idParamValidator, listAwardsValidator } from '../validators/awardValidator.js';

const router = Router();
router.get('/', listAwardsValidator, validate, getPublicAwards);
router.get('/:id', idParamValidator, validate, getPublicAward);
export default router;
