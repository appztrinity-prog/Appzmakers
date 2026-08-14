import { Router } from 'express';
import {
  createCountry,
  updateCountry,
  deleteCountry,
  getCountry,
  getCountries,
} from '../controllers/countryController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createCountryValidator,
  updateCountryValidator,
  idParamValidator,
  listCountriesValidator,
} from '../validators/countryValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get('/', ...adminOnly, listCountriesValidator, validate, getCountries);
router.post('/', ...adminOnly, createCountryValidator, validate, createCountry);
router.get('/:id', ...adminOnly, idParamValidator, validate, getCountry);
router.put(
  '/:id',
  ...adminOnly,
  updateCountryValidator,
  validate,
  updateCountry
);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteCountry);

export default router;
