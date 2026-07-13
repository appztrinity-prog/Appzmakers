import { Router } from 'express';
import { successResponse } from '../helpers/responseHelper.js';

const router = Router();

router.get('/', (_req, res) => {
  return successResponse(res, {
    message: 'Case Studies API ready',
    data: {
      module: 'case-studies',
      status: 'pending_implementation',
    },
  });
});

export default router;
