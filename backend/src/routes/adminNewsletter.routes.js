import { Router } from 'express';
import {
  getSubscribers,
  getSubscriber,
  deleteSubscriber,
  unsubscribeSubscriber,
  exportSubscribers,
  getNewsletterDashboard,
  getNewsletterStats,
  sendNewsletter,
} from '../controllers/newsletterController.js';
import {
  createCampaign,
  updateCampaign,
  deleteCampaign,
  getCampaigns,
  getCampaign,
  sendCampaign,
  scheduleCampaign,
  getTemplates,
} from '../controllers/campaignController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  idParamValidator as subscriberIdValidator,
  listSubscribersValidator,
  sendNewsletterValidator,
} from '../validators/newsletterValidator.js';
import {
  createCampaignValidator,
  updateCampaignValidator,
  idParamValidator as campaignIdValidator,
  scheduleCampaignValidator,
  sendCampaignValidator,
  listCampaignsValidator,
} from '../validators/campaignValidator.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

// Dashboard & templates
router.get('/dashboard', ...adminOnly, getNewsletterDashboard);
router.get('/stats', ...adminOnly, getNewsletterStats);
router.get('/templates', ...adminOnly, getTemplates);
router.post(
  '/send',
  ...adminOnly,
  sendNewsletterValidator,
  validate,
  sendNewsletter
);

// Subscribers
router.get(
  '/subscribers',
  ...adminOnly,
  listSubscribersValidator,
  validate,
  getSubscribers
);
router.get(
  '/export',
  ...adminOnly,
  listSubscribersValidator,
  validate,
  exportSubscribers
);
router.get(
  '/subscribers/:id',
  ...adminOnly,
  subscriberIdValidator,
  validate,
  getSubscriber
);
router.patch(
  '/subscribers/:id/unsubscribe',
  ...adminOnly,
  subscriberIdValidator,
  validate,
  unsubscribeSubscriber
);
router.delete(
  '/subscribers/:id',
  ...adminOnly,
  subscriberIdValidator,
  validate,
  deleteSubscriber
);

// Campaigns
router.get(
  '/campaigns',
  ...adminOnly,
  listCampaignsValidator,
  validate,
  getCampaigns
);
router.post(
  '/campaigns',
  ...adminOnly,
  createCampaignValidator,
  validate,
  createCampaign
);
router.get(
  '/campaigns/:id',
  ...adminOnly,
  campaignIdValidator,
  validate,
  getCampaign
);
router.put(
  '/campaigns/:id',
  ...adminOnly,
  updateCampaignValidator,
  validate,
  updateCampaign
);
router.delete(
  '/campaigns/:id',
  ...adminOnly,
  campaignIdValidator,
  validate,
  deleteCampaign
);
router.post(
  '/campaigns/:id/send',
  ...adminOnly,
  sendCampaignValidator,
  validate,
  sendCampaign
);
router.post(
  '/campaigns/:id/schedule',
  ...adminOnly,
  scheduleCampaignValidator,
  validate,
  scheduleCampaign
);

export default router;
