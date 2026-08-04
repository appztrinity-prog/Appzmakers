import { Router } from 'express';
import { successResponse } from '../helpers/responseHelper.js';

const router = Router();

router.get('/', (_req, res) => {
  return successResponse(res, {
    message: 'Blogs API ready',
    data: {
      module: 'blogs',
      status: 'pending_implementation',
    },
  });
});

export default router;
