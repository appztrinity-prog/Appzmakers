import { Router } from 'express';
import {
  createVacancy,
  updateVacancy,
  deleteVacancy,
  getVacancy,
  getVacancies,
  changeStatus,
  toggleFeatured,
  duplicateVacancy,
  reorderVacancies,
} from '../controllers/vacancyController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createVacancyValidator,
  updateVacancyValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  reorderValidator,
  listVacanciesValidator,
} from '../validators/vacancyValidator.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorizeAdminPanel,
];

router.get('/', ...adminOnly, listVacanciesValidator, validate, getVacancies);

router.patch(
  '/reorder',
  ...adminOnly,
  reorderValidator,
  validate,
  reorderVacancies
);

router.post('/', ...adminOnly, createVacancyValidator, validate, createVacancy);

router.get('/:id', ...adminOnly, idParamValidator, validate, getVacancy);

router.put(
  '/:id',
  ...adminOnly,
  updateVacancyValidator,
  validate,
  updateVacancy
);

router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteVacancy);

router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

router.patch(
  '/:id/featured',
  ...adminOnly,
  featuredValidator,
  validate,
  toggleFeatured
);

router.post(
  '/:id/duplicate',
  ...adminOnly,
  idParamValidator,
  validate,
  duplicateVacancy
);

export default router;
