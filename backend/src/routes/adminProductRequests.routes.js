import { Router } from 'express';
import {
  getProductRequests,
  getProductRequest,
  changeProductRequestStatus,
  deleteProductRequest,
} from '../controllers/productRequestController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  idParamValidator,
  changeProductRequestStatusValidator,
  listProductRequestsValidator,
} from '../validators/productRequestValidator.js';

const router = Router();

const adminOnly = [authenticate, authorizeAdminPanel];

router.get('/', ...adminOnly, listProductRequestsValidator, validate, getProductRequests);

router.get('/:id', ...adminOnly, idParamValidator, validate, getProductRequest);

router.patch(
  '/:id/status',
  ...adminOnly,
  changeProductRequestStatusValidator,
  validate,
  changeProductRequestStatus
);

router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteProductRequest);

export default router;
