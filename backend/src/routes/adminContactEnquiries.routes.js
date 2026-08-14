import { Router } from 'express';
import {
  getEnquiries,
  getEnquiry,
  updateEnquiry,
  deleteEnquiry,
  changeStatus,
  assignEnquiry,
  replyToEnquiry,
  getAnalytics,
  exportEnquiries,
} from '../controllers/contactEnquiryController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  idParamValidator,
  updateEnquiryValidator,
  changeStatusValidator,
  assignValidator,
  replyValidator,
  listEnquiriesValidator,
} from '../validators/contactEnquiryValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get('/', ...adminOnly, listEnquiriesValidator, validate, getEnquiries);

router.get('/export', ...adminOnly, listEnquiriesValidator, validate, exportEnquiries);

router.get('/analytics', ...adminOnly, getAnalytics);

router.get('/:id', ...adminOnly, idParamValidator, validate, getEnquiry);

router.put(
  '/:id',
  ...adminOnly,
  updateEnquiryValidator,
  validate,
  updateEnquiry
);

router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteEnquiry);

router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

router.patch(
  '/:id/assign',
  ...adminOnly,
  assignValidator,
  validate,
  assignEnquiry
);

router.post(
  '/:id/reply',
  ...adminOnly,
  replyValidator,
  validate,
  replyToEnquiry
);

export default router;
