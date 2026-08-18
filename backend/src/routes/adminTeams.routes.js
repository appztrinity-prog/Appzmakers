import { Router } from 'express';
import {
  createTeam,
  updateTeam,
  deleteTeam,
  getTeam,
  getTeams,
  changeStatus,
} from '../controllers/teamController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeAdminPanel } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createTeamValidator,
  updateTeamValidator,
  idParamValidator,
  changeStatusValidator,
  listTeamsValidator,
} from '../validators/teamValidator.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorizeAdminPanel,
];

router.get('/', ...adminOnly, listTeamsValidator, validate, getTeams);
router.post('/', ...adminOnly, createTeamValidator, validate, createTeam);
router.get('/:id', ...adminOnly, idParamValidator, validate, getTeam);
router.put('/:id', ...adminOnly, updateTeamValidator, validate, updateTeam);
router.delete('/:id', ...adminOnly, idParamValidator, validate, deleteTeam);
router.patch(
  '/:id/status',
  ...adminOnly,
  changeStatusValidator,
  validate,
  changeStatus
);

export default router;
