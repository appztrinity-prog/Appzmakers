import { Router } from 'express';
import {
  getPublicCountries,
  getPublicManagers,
} from '../controllers/countryController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  idParamValidator,
  listCountriesValidator,
} from '../validators/countryValidator.js';

const router = Router();

/**
 * GET /api/countries
 * Active countries for public booking form.
 */
router.get('/', listCountriesValidator, validate, getPublicCountries);

/**
 * GET /api/countries/:id/managers
 * Active managers for a country (public, limited fields).
 */
router.get('/:id/managers', idParamValidator, validate, getPublicManagers);

export default router;
