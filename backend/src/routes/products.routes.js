import { Router } from 'express';
import { successResponse } from '../helpers/responseHelper.js';

const router = Router();

router.get('/', (_req, res) => {
  return successResponse(res, {
    message: 'Products API ready',
    data: {
      module: 'products',
      status: 'pending_implementation',
    },
  });
});

export default router;
