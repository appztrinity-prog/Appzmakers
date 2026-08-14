import { Router } from 'express';
import { getPublicAwards } from '../controllers/awardController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { listAwardsValidator } from '../validators/awardValidator.js';

const router = Router();
router.get('/', listAwardsValidator, validate, getPublicAwards);
export default router;
