import { Router } from 'express';
import {
  applyForJob,
  getApplicationStatus,
} from '../controllers/jobApplicationController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { uploadSingle, requireResumeOrUrl } from '../middlewares/uploadMiddleware.js';
import { formRateLimiter } from '../middlewares/rateLimiter.js';
import {
  applyValidator,
  applicationNumberParamValidator,
} from '../validators/jobApplicationValidator.js';

const router = Router();

/**
 * POST /api/jobs/apply
 * multipart/form-data with field "file" (resume) OR JSON/body with resumeUrl
 */
router.post(
  '/apply',
  formRateLimiter,
  uploadSingle('resume'),
  requireResumeOrUrl,
  applyValidator,
  validate,
  applyForJob
);

/**
 * GET /api/jobs/application/:applicationNumber
 */
router.get(
  '/application/:applicationNumber',
  applicationNumberParamValidator,
  validate,
  getApplicationStatus
);

export default router;
