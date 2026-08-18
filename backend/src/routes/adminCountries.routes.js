import { Router } from 'express';
import {
  createCountry,
  updateCountry,
  deleteCountry,
  getCountry,
  getCountries,
} from '../controllers/countryController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createCountryValidator,
  updateCountryValidator,
  idParamValidator,
  listCountriesValidator,
} from '../validators/countryValidator.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorizeAdminPanel,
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
