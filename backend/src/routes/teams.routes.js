import { Router } from 'express';
import { getPublicTeams } from '../controllers/teamController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { listTeamsValidator } from '../validators/teamValidator.js';

const router = Router();

/**
 * GET /api/teams — active teams only
 */
router.get('/', listTeamsValidator, validate, getPublicTeams);

export default router;
