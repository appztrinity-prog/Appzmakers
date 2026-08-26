import { Router } from 'express';
import {
  getAdminSettings,
  updateSettings,
  updateLogo,
  updateFavicon,
  updateHomeBanner,
  updateCompanyProfile,
} from '../controllers/settingsController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeSettingsAdmin } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import { uploadSingle, requireFile } from '../middlewares/uploadMiddleware.js';
import { updateSettingsValidator } from '../validators/settingsValidator.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorizeSettingsAdmin,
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

/**
 * PATCH /api/admin/settings/company-profile
 */
router.patch(
  '/company-profile',
  ...adminOnly,
  uploadSingle('document'),
  requireFile,
  updateCompanyProfile
);

export default router;
