import { Router } from 'express';
import {
  getAdminSettings,
  updateSettings,
  updateLogo,
  updateFavicon,
  updateHomeBanner,
} from '../controllers/settingsController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { uploadSingle, requireFile } from '../middlewares/uploadMiddleware.js';
import { updateSettingsValidator } from '../validators/settingsValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

/**
 * GET /api/admin/settings
 */
router.get('/', ...adminOnly, getAdminSettings);

/**
 * PUT /api/admin/settings
 */
router.put(
  '/',
  ...adminOnly,
  updateSettingsValidator,
  validate,
  updateSettings
);

/**
 * PATCH /api/admin/settings/logo
 */
router.patch(
  '/logo',
  ...adminOnly,
  uploadSingle('image'),
  requireFile,
  updateLogo
);

/**
 * PATCH /api/admin/settings/favicon
 */
router.patch(
  '/favicon',
  ...adminOnly,
  uploadSingle('image'),
  requireFile,
  updateFavicon
);

/**
 * PATCH /api/admin/settings/home-banner
 */
router.patch(
  '/home-banner',
  ...adminOnly,
  uploadSingle('image'),
  requireFile,
  updateHomeBanner
);

export default router;
