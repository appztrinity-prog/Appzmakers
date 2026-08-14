import { Router } from 'express';
import {
  getPublicTeamMembers,
  getPublicTeamMember,
} from '../controllers/teamMemberController.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  listTeamMembersValidator,
  idParamValidator,
} from '../validators/teamMemberValidator.js';

const router = Router();

/**
 * GET /api/team-members — active members only
 */
router.get('/', listTeamMembersValidator, validate, getPublicTeamMembers);

/**
 * GET /api/team-members/:id — profile + team + skills + case studies
 */
router.get('/:id', idParamValidator, validate, getPublicTeamMember);

export default router;
