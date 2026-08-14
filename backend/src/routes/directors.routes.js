import { Router } from 'express';
import { getPublicDirectors } from '../controllers/directorController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { listDirectorsValidator } from '../validators/directorValidator.js';

const router = Router();

router.get('/', listDirectorsValidator, validate, getPublicDirectors);

export default router;
