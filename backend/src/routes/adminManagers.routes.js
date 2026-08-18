import { Router } from 'express';
import {
  createManager,
  updateManager,
  deleteManager,
  getManager,
  getManagers,
  changeStatus,
} from '../controllers/managerController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeSettingsAdmin } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createManagerValidator,
  updateManagerValidator,
  idParamValidator,
  changeStatusValidator,
  listManagersValidator,
} from '../validators/managerValidator.js';

const router = Router();

const settingsAdminOnly = [authenticate, authorizeSettingsAdmin];

router.get('/', ...settingsAdminOnly, listManagersValidator, validate, getManagers);
router.post('/', ...settingsAdminOnly, createManagerValidator, validate, createManager);
router.get('/:id', ...settingsAdminOnly, idParamValidator, validate, getManager);
router.put('/:id', ...settingsAdminOnly, updateManagerValidator, validate, updateManager);
router.delete('/:id', ...settingsAdminOnly, idParamValidator, validate, deleteManager);
router.patch('/:id/status', ...settingsAdminOnly, changeStatusValidator, validate, changeStatus);

export default router;
