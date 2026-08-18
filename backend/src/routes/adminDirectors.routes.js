import { Router } from 'express';
import {
  createDirector,
  updateDirector,
  deleteDirector,
  getDirector,
  getDirectors,
  changeStatus,
} from '../controllers/directorController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createDirectorValidator,
  updateDirectorValidator,
  idParamValidator,
  changeStatusValidator,
  listDirectorsValidator,
} from '../validators/directorValidator.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorizeAdminPanel,
];

router.get('/', ...adminOnly, listDirectorsValidator, validate, getDirectors);
router.post('/', ...adminOnly, createDirectorValidator, validate, createDirector);
router.get('/:id', ...adminOnly, idParamValidator, validate, getDirector);
router.put('/:id', ...adminOnly, updateDirectorValidator, validate, updateDirector);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteDirector);
router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

export default router;
