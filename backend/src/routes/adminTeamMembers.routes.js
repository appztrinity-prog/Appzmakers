import { Router } from 'express';
import {
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  getTeamMember,
  getTeamMembers,
  changeStatus,
  toggleFeatured,
} from '../controllers/teamMemberController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  createTeamMemberValidator,
  updateTeamMemberValidator,
  idParamValidator,
  changeStatusValidator,
  featuredValidator,
  listTeamMembersValidator,
} from '../validators/teamMemberValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.get('/', ...adminOnly, listTeamMembersValidator, validate, getTeamMembers);
router.post(
  '/',
  ...adminOnly,
  createTeamMemberValidator,
  validate,
  createTeamMember
);
router.get('/:id', ...adminOnly, idParamValidator, validate, getTeamMember);
router.put(
  '/:id',
  ...adminOnly,
  updateTeamMemberValidator,
  validate,
  updateTeamMember
);
router.delete(
  '/:id',
  ...adminOnly,
  idParamValidator,
  validate,
  deleteTeamMember
);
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

export default router;
