import { Router } from 'express';
import {
  createCountryManager,
  updateCountryManager,
  deleteCountryManager,
  getCountryManager,
  getCountryManagers,
  changeCountryManagerStatus,
} from '../controllers/countryManagerController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createCountryManagerValidator,
  updateCountryManagerValidator,
  idParamValidator,
  changeStatusValidator,
  listCountryManagersValidator,
} from '../validators/countryManagerValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get(
  '/',
  ...adminOnly,
  listCountryManagersValidator,
  validate,
  getCountryManagers
);
router.post(
  '/',
  ...adminOnly,
  createCountryManagerValidator,
  validate,
  createCountryManager
);
router.get('/:id', ...adminOnly, idParamValidator, validate, getCountryManager);
router.put(
  '/:id',
  ...adminOnly,
  updateCountryManagerValidator,
  validate,
  updateCountryManager
);
router.delete(
  '/:id',
  ...adminOnly,
  idParamValidator,
  validate,
  deleteCountryManager
);
router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeCountryManagerStatus
);

export default router;
