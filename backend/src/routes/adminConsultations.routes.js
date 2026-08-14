import { Router } from 'express';
import {
  getConsultations,
  getConsultation,
  updateConsultation,
  deleteConsultation,
  changeConsultationStatus,
  assignManager,
  createCalendar,
  sendConsultationEmail,
  getWhatsAppLink,
  getConsultationDashboard,
  exportConsultations,
} from '../controllers/consultationController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  idParamValidator,
  updateConsultationValidator,
  changeStatusValidator,
  assignManagerValidator,
  sendEmailValidator,
  listConsultationsValidator,
} from '../validators/consultationValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get(
  '/',
  ...adminOnly,
  listConsultationsValidator,
  validate,
  getConsultations
);

router.get(
  '/export',
  ...adminOnly,
  listConsultationsValidator,
  validate,
  exportConsultations
);

router.get('/dashboard', ...adminOnly, getConsultationDashboard);

router.get('/:id', ...adminOnly, idParamValidator, validate, getConsultation);

router.put(
  '/:id',
  ...adminOnly,
  updateConsultationValidator,
  validate,
  updateConsultation
);

router.delete(
  '/:id',
  ...adminOnly,
  idParamValidator,
  validate,
  deleteConsultation
);

router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeConsultationStatus
);

router.patch(
  '/:id/assign-manager',
  ...adminOnly,
  assignManagerValidator,
  validate,
  assignManager
);

router.post(
  '/:id/create-calendar',
  ...adminOnly,
  idParamValidator,
  validate,
  createCalendar
);

router.post(
  '/:id/send-email',
  ...adminOnly,
  sendEmailValidator,
  validate,
  sendConsultationEmail
);

router.get(
  '/:id/whatsapp-link',
  ...adminOnly,
  idParamValidator,
  validate,
  getWhatsAppLink
);

export default router;
