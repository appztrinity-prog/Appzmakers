import { Router } from 'express';
import {
  createPartner,
  updatePartner,
  deletePartner,
  getPartner,
  getPartners,
  changeStatus,
} from '../controllers/partnerController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createPartnerValidator,
  updatePartnerValidator,
  idParamValidator,
  changeStatusValidator,
  listPartnersValidator,
} from '../validators/partnerValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();
const adminOnly = [authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER)];

router.get('/', ...adminOnly, listPartnersValidator, validate, getPartners);
router.post('/', ...adminOnly, createPartnerValidator, validate, createPartner);
router.get('/:id', ...adminOnly, idParamValidator, validate, getPartner);
router.put('/:id', ...adminOnly, updatePartnerValidator, validate, updatePartner);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deletePartner);
router.patch('/:id/status', ...adminOnly, changeStatusValidator, validate, changeStatus);

export default router;
