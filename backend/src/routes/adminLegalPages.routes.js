import { Router } from 'express';
import {
  createLegalPage,
  updateLegalPage,
  deleteLegalPage,
  getLegalPage,
  getLegalPages,
  changeStatus,
} from '../controllers/legalPageController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createLegalPageValidator,
  updateLegalPageValidator,
  idParamValidator,
  changeStatusValidator,
  listLegalPagesValidator,
} from '../validators/legalPageValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();
const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get('/', ...adminOnly, listLegalPagesValidator, validate, getLegalPages);
router.post('/', ...adminOnly, createLegalPageValidator, validate, createLegalPage);
router.get('/:id', ...adminOnly, idParamValidator, validate, getLegalPage);
router.put('/:id', ...adminOnly, updateLegalPageValidator, validate, updateLegalPage);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteLegalPage);
router.patch('/:id/status', ...adminOnly, changeStatusValidator, validate, changeStatus);

export default router;
