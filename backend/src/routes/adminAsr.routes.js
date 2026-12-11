import { Router } from 'express';
import {
  createAsr,
  updateAsr,
  deleteAsr,
  getAsr,
  getAsrList,
  changeStatus,
} from '../controllers/socialResponsibilityController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createAsrValidator,
  updateAsrValidator,
  idParamValidator,
  changeStatusValidator,
  listAsrValidator,
} from '../validators/socialResponsibilityValidator.js';

const router = Router();
const adminOnly = [authenticate, authorizeAdminPanel];

router.get('/', ...adminOnly, listAsrValidator, validate, getAsrList);
router.post('/', ...adminOnly, createAsrValidator, validate, createAsr);
router.get('/:id', ...adminOnly, idParamValidator, validate, getAsr);
router.put('/:id', ...adminOnly, updateAsrValidator, validate, updateAsr);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteAsr);
router.patch('/:id/status', ...adminOnly, changeStatusValidator, validate, changeStatus);

export default router;
