import { Router } from 'express';
import {
  createStartup,
  updateStartup,
  deleteStartup,
  getStartup,
  getStartups,
  changeStatus,
} from '../controllers/startupController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createStartupValidator,
  updateStartupValidator,
  idParamValidator,
  changeStatusValidator,
  listStartupsValidator,
} from '../validators/startupValidator.js';

const router = Router();
const adminOnly = [authenticate, authorizeAdminPanel];

router.get('/', ...adminOnly, listStartupsValidator, validate, getStartups);
router.post('/', ...adminOnly, createStartupValidator, validate, createStartup);
router.get('/:id', ...adminOnly, idParamValidator, validate, getStartup);
router.put('/:id', ...adminOnly, updateStartupValidator, validate, updateStartup);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteStartup);
router.patch('/:id/status', ...adminOnly, changeStatusValidator, validate, changeStatus);

export default router;
