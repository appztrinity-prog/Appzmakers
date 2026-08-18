import { Router } from 'express';
import {
  getApplications,
  getApplication,
  updateApplication,
  deleteApplication,
  changeStatus,
  scheduleInterview,
  updateRemarks,
  getAnalytics,
  exportApplications,
} from '../controllers/jobApplicationController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  idParamValidator,
  updateApplicationValidator,
  changeStatusValidator,
  interviewValidator,
  remarksValidator,
  listApplicationsValidator,
} from '../validators/jobApplicationValidator.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorizeAdminPanel,
];

router.get(
  '/',
  ...adminOnly,
  listApplicationsValidator,
  validate,
  getApplications
);

router.get('/export', ...adminOnly, listApplicationsValidator, validate, exportApplications);

router.get('/analytics', ...adminOnly, getAnalytics);

router.get('/:id', ...adminOnly, idParamValidator, validate, getApplication);

router.put(
  '/:id',
  ...adminOnly,
  updateApplicationValidator,
  validate,
  updateApplication
);

router.delete(
  '/:id',
  ...adminOnly,
  idParamValidator,
  validate,
  deleteApplication
);

router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

router.patch(
  '/:id/interview',
  ...adminOnly,
  interviewValidator,
  validate,
  scheduleInterview
);

router.patch(
  '/:id/remarks',
  ...adminOnly,
  remarksValidator,
  validate,
  updateRemarks
);

export default router;
