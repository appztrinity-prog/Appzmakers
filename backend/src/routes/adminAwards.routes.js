import { Router } from 'express';
import {
  createAward,
  updateAward,
  deleteAward,
  getAward,
  getAwards,
  changeStatus,
} from '../controllers/awardController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createAwardValidator,
  updateAwardValidator,
  idParamValidator,
  changeStatusValidator,
  listAwardsValidator,
} from '../validators/awardValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();
const adminOnly = [authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER)];

router.get('/', ...adminOnly, listAwardsValidator, validate, getAwards);
router.post('/', ...adminOnly, createAwardValidator, validate, createAward);
router.get('/:id', ...adminOnly, idParamValidator, validate, getAward);
router.put('/:id', ...adminOnly, updateAwardValidator, validate, updateAward);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteAward);
router.patch('/:id/status', ...adminOnly, changeStatusValidator, validate, changeStatus);

export default router;
