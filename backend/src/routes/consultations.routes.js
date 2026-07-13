import { Router } from 'express';
import { successResponse } from '../helpers/responseHelper.js';
import { formRateLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.use(formRateLimiter);

router.get('/', (_req, res) => {
  return successResponse(res, {
    message: 'Consultations API ready',
    data: {
      module: 'consultations',
      status: 'pending_implementation',
    },
  });
});

export default router;
