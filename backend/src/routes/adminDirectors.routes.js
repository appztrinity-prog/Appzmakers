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
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createDirectorValidator,
  updateDirectorValidator,
  idParamValidator,
  changeStatusValidator,
  listDirectorsValidator,
} from '../validators/directorValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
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
