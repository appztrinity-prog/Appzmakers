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
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createLegalPageValidator,
  updateLegalPageValidator,
  idParamValidator,
  changeStatusValidator,
  listLegalPagesValidator,
} from '../validators/legalPageValidator.js';

const router = Router();
const adminOnly = [
  authenticate,
  authorizeAdminPanel,
];

router.get('/', ...adminOnly, listLegalPagesValidator, validate, getLegalPages);
router.post('/', ...adminOnly, createLegalPageValidator, validate, createLegalPage);
router.get('/:id', ...adminOnly, idParamValidator, validate, getLegalPage);
router.put('/:id', ...adminOnly, updateLegalPageValidator, validate, updateLegalPage);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteLegalPage);
router.patch('/:id/status', ...adminOnly, changeStatusValidator, validate, changeStatus);

export default router;
