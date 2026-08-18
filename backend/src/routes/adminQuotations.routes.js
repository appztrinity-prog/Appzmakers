import { Router } from 'express';
import {
  getQuotations,
  getQuotation,
  updateQuotation,
  deleteQuotation,
  changeStatus,
  changePriority,
  assignQuotation,
  sendEmail,
  getWhatsAppLink,
  getDashboard,
  exportQuotations,
} from '../controllers/quotationController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  idParamValidator,
  updateQuotationValidator,
  changeStatusValidator,
  changePriorityValidator,
  assignValidator,
  sendEmailValidator,
  listQuotationsValidator,
} from '../validators/quotationValidator.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorizeAdminPanel,
];

router.get('/', ...adminOnly, listQuotationsValidator, validate, getQuotations);

router.get('/export', ...adminOnly, listQuotationsValidator, validate, exportQuotations);

router.get('/dashboard', ...adminOnly, getDashboard);

router.get('/:id', ...adminOnly, idParamValidator, validate, getQuotation);

router.put(
  '/:id',
  ...adminOnly,
  updateQuotationValidator,
  validate,
  updateQuotation
);

router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteQuotation);

router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

router.patch(
  '/:id/priority',
  ...adminOnly,
  changePriorityValidator,
  validate,
  changePriority
);

router.patch(
  '/:id/assign',
  ...adminOnly,
  assignValidator,
  validate,
  assignQuotation
);

router.post(
  '/:id/send-email',
  ...adminOnly,
  sendEmailValidator,
  validate,
  sendEmail
);

router.get(
  '/:id/whatsapp-link',
  ...adminOnly,
  idParamValidator,
  validate,
  getWhatsAppLink
);

export default router;
