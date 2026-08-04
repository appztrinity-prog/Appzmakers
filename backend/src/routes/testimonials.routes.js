import { Router } from 'express';
import { successResponse } from '../helpers/responseHelper.js';

const router = Router();

router.get('/', (_req, res) => {
  return successResponse(res, {
    message: 'Testimonials API ready',
    data: {
      module: 'testimonials',
      status: 'pending_implementation',
    },
  });
});

export default router;
