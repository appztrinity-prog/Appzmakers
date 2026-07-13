import { Router } from 'express';
import { getSettings } from '../controllers/settingsController.js';

const router = Router();

/**
 * GET /api/settings
 * Public — no auth required
 */
router.get('/', getSettings);

export default router;
