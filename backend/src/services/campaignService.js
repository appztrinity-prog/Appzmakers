import CampaignRepository from '../repositories/CampaignRepository.js';
import NewsletterRepository from '../repositories/NewsletterRepository.js';
import { logActivity } from './activityLogService.js';
import { sendNewsletterCampaignEmail } from './emailService.js';
import newsletterService from './newsletterService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { env } from '../config/env.js';
import {
  HTTP_STATUS,
  NEWSLETTER_CAMPAIGN_STATUS,
  NEWSLETTER_EMAIL_TEMPLATE,
  NEWSLETTER_DELIVERY_STATUS,
} from '../constants/index.js';
import logger from '../utils/logger.js';

const campaignRepo = new CampaignRepository();
const newsletterRepo = new NewsletterRepository();

const stripHtml = (value = '') =>
  String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim();

const sanitizeText = (value, maxLen = 50000) =>
  stripHtml(value).slice(0, maxLen);

/** Allow HTML content for campaign bodies (admin-authored). */
const sanitizeHtmlContent = (value, maxLen = 200000) =>
  String(value || '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .slice(0, maxLen);

const formatCampaign = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const TEMPLATE_DEFAULTS = {
  [NEWSLETTER_EMAIL_TEMPLATE.COMPANY_UPDATES]:
    '<h2>Company Updates</h2><p>Here are the latest updates from AppZ Makers.</p>',
  [NEWSLETTER_EMAIL_TEMPLATE.NEW_BLOGS]:
    '<h2>New Blogs</h2><p>Check out our latest articles.</p>',
  [NEWSLETTER_EMAIL_TEMPLATE.EVENTS]:
    '<h2>Upcoming Events</h2><p>Join us at our next event.</p>',
  [NEWSLETTER_EMAIL_TEMPLATE.PRODUCT_LAUNCH]:
    '<h2>Product Launch</h2><p>Discover our newest product.</p>',
  [NEWSLETTER_EMAIL_TEMPLATE.OFFERS]:
    '<h2>Special Offers</h2><p>Exclusive offers for our subscribers.</p>',
  [NEWSLETTER_EMAIL_TEMPLATE.CUSTOM]: '<p>Your newsletter content here.</p>',
};

let processingLock = false;
let schedulerStarted = false;

class CampaignService {
  async createCampaign(payload, admin, meta = {}) {
    const campaignName = sanitizeText(payload.campaignName, 255);
    const subject = sanitizeText(payload.subject, 255);
    const emailTemplate =
      payload.emailTemplate || NEWSLETTER_EMAIL_TEMPLATE.CUSTOM;
    let emailContent = payload.emailContent
      ? sanitizeHtmlContent(payload.emailContent)
      : TEMPLATE_DEFAULTS[emailTemplate] || TEMPLATE_DEFAULTS.custom;

    if (!campaignName) {
      throw new AppError(
        'Campaign name is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!subject) {
      throw new AppError('Subject is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (
      !Object.values(NEWSLETTER_EMAIL_TEMPLATE).includes(emailTemplate)
    ) {
      throw new AppError('Invalid email template', HTTP_STATUS.BAD_REQUEST);
    }
    if (!emailContent) {
      throw new AppError(
        'Email content is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const status = payload.status || NEWSLETTER_CAMPAIGN_STATUS.DRAFT;
    if (!Object.values(NEWSLETTER_CAMPAIGN_STATUS).includes(status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }
    if (
      status === NEWSLETTER_CAMPAIGN_STATUS.SENDING ||
      status === NEWSLETTER_CAMPAIGN_STATUS.COMPLETED
    ) {
      throw new AppError(
        'Cannot create a campaign in sending/completed status',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    let scheduledAt = null;
    if (payload.scheduledAt) {
      scheduledAt = new Date(payload.scheduledAt);
      if (Number.isNaN(scheduledAt.getTime())) {
        throw new AppError('Invalid scheduledAt', HTTP_STATUS.BAD_REQUEST);
      }
    }

    const finalStatus =
      status === NEWSLETTER_CAMPAIGN_STATUS.SCHEDULED || scheduledAt
        ? NEWSLETTER_CAMPAIGN_STATUS.SCHEDULED
        : NEWSLETTER_CAMPAIGN_STATUS.DRAFT;

    if (
      finalStatus === NEWSLETTER_CAMPAIGN_STATUS.SCHEDULED &&
      !scheduledAt
    ) {
      throw new AppError(
        'scheduledAt is required for scheduled campaigns',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const created = await campaignRepo.create({
      campaignName,
      subject,
      emailTemplate,
      emailContent,
      status: finalStatus,
      scheduledAt,
      createdBy: admin?.id || null,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'newsletter.campaign_created',
      entityType: 'NewsletterCampaign',
      entityId: created.id,
      details: {
        campaignName,
        status: finalStatus,
        scheduledAt,
      },
      ipAddress: meta.ip,
    });

    logger.info(`Newsletter campaign created #${created.id}: ${campaignName}`);

    return formatCampaign(
      await campaignRepo.findByIdWithRelations(created.id)
    );
  }

  async updateCampaign(id, payload, admin, meta = {}) {
    const campaign = await campaignRepo.findById(id);
    if (!campaign) {
      throw new AppError('Campaign not found', HTTP_STATUS.NOT_FOUND);
    }

    if (
      campaign.status === NEWSLETTER_CAMPAIGN_STATUS.SENDING ||
      campaign.status === NEWSLETTER_CAMPAIGN_STATUS.COMPLETED
    ) {
      throw new AppError(
        'Cannot update a campaign that is sending or completed',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const updates = {};

    if (payload.campaignName !== undefined) {
      updates.campaignName = sanitizeText(payload.campaignName, 255);
      if (!updates.campaignName) {
        throw new AppError(
          'Campaign name is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }
    if (payload.subject !== undefined) {
      updates.subject = sanitizeText(payload.subject, 255);
      if (!updates.subject) {
        throw new AppError('Subject is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.emailTemplate !== undefined) {
      if (
        !Object.values(NEWSLETTER_EMAIL_TEMPLATE).includes(
          payload.emailTemplate
        )
      ) {
        throw new AppError('Invalid email template', HTTP_STATUS.BAD_REQUEST);
      }
      updates.emailTemplate = payload.emailTemplate;
    }
    if (payload.emailContent !== undefined) {
      updates.emailContent = sanitizeHtmlContent(payload.emailContent);
      if (!updates.emailContent) {
        throw new AppError(
          'Email content is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }
    if (payload.status !== undefined) {
      if (
        !Object.values(NEWSLETTER_CAMPAIGN_STATUS).includes(payload.status)
      ) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      if (
        payload.status === NEWSLETTER_CAMPAIGN_STATUS.SENDING ||
        payload.status === NEWSLETTER_CAMPAIGN_STATUS.COMPLETED
      ) {
        throw new AppError(
          'Use send/schedule endpoints to change to sending/completed',
          HTTP_STATUS.BAD_REQUEST
        );
      }
      updates.status = payload.status;
    }
    if (payload.scheduledAt !== undefined) {
      if (payload.scheduledAt === null || payload.scheduledAt === '') {
        updates.scheduledAt = null;
      } else {
        const scheduledAt = new Date(payload.scheduledAt);
        if (Number.isNaN(scheduledAt.getTime())) {
          throw new AppError('Invalid scheduledAt', HTTP_STATUS.BAD_REQUEST);
        }
        updates.scheduledAt = scheduledAt;
      }
    }

    await campaign.update(updates);

    await logActivity({
      adminId: admin?.id,
      action: 'newsletter.campaign_updated',
      entityType: 'NewsletterCampaign',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatCampaign(await campaignRepo.findByIdWithRelations(id));
  }

  async deleteCampaign(id, admin, meta = {}) {
    const campaign = await campaignRepo.findById(id);
    if (!campaign) {
      throw new AppError('Campaign not found', HTTP_STATUS.NOT_FOUND);
    }

    if (campaign.status === NEWSLETTER_CAMPAIGN_STATUS.SENDING) {
      throw new AppError(
        'Cannot delete a campaign that is currently sending',
        HTTP_STATUS.CONFLICT
      );
    }

    const snapshot = formatCampaign(campaign);
    await campaign.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'newsletter.campaign_deleted',
      entityType: 'NewsletterCampaign',
      entityId: id,
      details: { campaignName: snapshot.campaignName },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async getCampaigns(query = {}) {
    const result = await campaignRepo.search(query);
    return {
      campaigns: result.rows.map(formatCampaign),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getCampaignById(id) {
    const record = await campaignRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Campaign not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatCampaign(record);
  }

  async scheduleCampaign(id, scheduledAt, admin, meta = {}) {
    const campaign = await campaignRepo.findById(id);
    if (!campaign) {
      throw new AppError('Campaign not found', HTTP_STATUS.NOT_FOUND);
    }

    if (
      campaign.status === NEWSLETTER_CAMPAIGN_STATUS.SENDING ||
      campaign.status === NEWSLETTER_CAMPAIGN_STATUS.COMPLETED
    ) {
      throw new AppError(
        'Cannot schedule a campaign that is sending or completed',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const when = new Date(scheduledAt);
    if (Number.isNaN(when.getTime())) {
      throw new AppError('Invalid scheduledAt', HTTP_STATUS.BAD_REQUEST);
    }
    if (when.getTime() <= Date.now()) {
      throw new AppError(
        'scheduledAt must be in the future',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    await campaign.update({
      status: NEWSLETTER_CAMPAIGN_STATUS.SCHEDULED,
      scheduledAt: when,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'newsletter.campaign_scheduled',
      entityType: 'NewsletterCampaign',
      entityId: id,
      details: {
        campaignName: campaign.campaignName,
        scheduledAt: when,
      },
      ipAddress: meta.ip,
    });

    logger.info(
      `Newsletter campaign scheduled #${id} for ${when.toISOString()}`
    );

    return formatCampaign(await campaignRepo.findByIdWithRelations(id));
  }

  async sendCampaign(id, filters = {}, admin, meta = {}) {
    const campaign = await campaignRepo.findById(id);
    if (!campaign) {
      throw new AppError('Campaign not found', HTTP_STATUS.NOT_FOUND);
    }

    if (campaign.status === NEWSLETTER_CAMPAIGN_STATUS.SENDING) {
      throw new AppError(
        'Campaign is already sending',
        HTTP_STATUS.CONFLICT
      );
    }
    if (campaign.status === NEWSLETTER_CAMPAIGN_STATUS.COMPLETED) {
      throw new AppError(
        'Campaign has already been sent',
        HTTP_STATUS.CONFLICT
      );
    }
    if (campaign.status === NEWSLETTER_CAMPAIGN_STATUS.CANCELLED) {
      throw new AppError(
        'Cannot send a cancelled campaign',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    return this.#dispatchCampaign(campaign, filters, admin, meta);
  }

  async #dispatchCampaign(campaign, filters = {}, admin = null, meta = {}) {
    await campaign.update({
      status: NEWSLETTER_CAMPAIGN_STATUS.SENDING,
    });

    const recipients = await newsletterRepo.findActiveRecipients({
      country: filters.country,
      preferredLanguage: filters.preferredLanguage || filters.language,
      source: filters.source,
    });

    const totalRecipients = recipients.length;
    let successful = 0;
    let failed = 0;

    const apiBase =
      env.app?.apiUrl ||
      process.env.API_URL ||
      `http://localhost:${env.port}`;

    for (const subscriber of recipients) {
      const history = await campaignRepo.createHistory([
        {
          campaignId: campaign.id,
          subscriberId: subscriber.id,
          email: subscriber.email,
          deliveryStatus: NEWSLETTER_DELIVERY_STATUS.PENDING,
          opened: false,
          clicked: false,
        },
      ]);
      const historyRow = history[0];

      const token = await newsletterService.ensureUnsubscribeToken(subscriber);
      const unsubscribeUrl = newsletterService.buildUnsubscribeUrl(token);
      const openPixelUrl = `${apiBase}/api/newsletter/track/open/${historyRow.id}`;

      try {
        const result = await sendNewsletterCampaignEmail({
          to: subscriber.email,
          subject: campaign.subject,
          htmlContent: campaign.emailContent,
          unsubscribeUrl,
          openPixelUrl,
        });

        if (result.sent) {
          successful += 1;
          await historyRow.update({
            deliveryStatus: NEWSLETTER_DELIVERY_STATUS.SENT,
            sentAt: new Date(),
          });
          await subscriber.update({ lastEmailSent: new Date() });
        } else {
          failed += 1;
          await historyRow.update({
            deliveryStatus: NEWSLETTER_DELIVERY_STATUS.FAILED,
            sentAt: new Date(),
          });
        }
      } catch (error) {
        failed += 1;
        logger.error(
          `Campaign #${campaign.id} send failed for ${subscriber.email}:`,
          error.message
        );
        await historyRow.update({
          deliveryStatus: NEWSLETTER_DELIVERY_STATUS.FAILED,
          sentAt: new Date(),
        });
      }
    }

    await campaign.update({
      status: NEWSLETTER_CAMPAIGN_STATUS.COMPLETED,
      sentAt: new Date(),
      totalRecipients,
      successfulDeliveries: successful,
      failedDeliveries: failed,
      scheduledAt: campaign.scheduledAt,
    });

    await logActivity({
      adminId: admin?.id || null,
      action: 'newsletter.campaign_sent',
      entityType: 'NewsletterCampaign',
      entityId: campaign.id,
      details: {
        campaignName: campaign.campaignName,
        totalRecipients,
        successful,
        failed,
      },
      ipAddress: meta.ip,
    });

    logger.info(
      `Newsletter campaign sent #${campaign.id}: ${successful}/${totalRecipients} delivered`
    );

    return formatCampaign(
      await campaignRepo.findByIdWithRelations(campaign.id)
    );
  }

  async processDueCampaigns() {
    if (processingLock) return { processed: 0 };
    processingLock = true;
    try {
      const due = await campaignRepo.findDueScheduled(new Date());
      let processed = 0;
      for (const campaign of due) {
        try {
          await this.#dispatchCampaign(campaign, {}, null, {});
          processed += 1;
        } catch (error) {
          logger.error(
            `Failed processing scheduled campaign #${campaign.id}:`,
            error.message
          );
          await campaign.update({
            status: NEWSLETTER_CAMPAIGN_STATUS.DRAFT,
          });
        }
      }
      return { processed };
    } finally {
      processingLock = false;
    }
  }

  startScheduler(intervalMs = 60000) {
    if (schedulerStarted) return;
    schedulerStarted = true;
    setInterval(() => {
      this.processDueCampaigns().catch((err) =>
        logger.error('Newsletter scheduler error:', err.message)
      );
    }, intervalMs);
    logger.info(
      `Newsletter campaign scheduler started (every ${intervalMs}ms)`
    );
  }

  async trackOpen(historyId) {
    const history = await campaignRepo.findHistoryById(historyId);
    if (!history) return null;
    if (!history.opened) {
      await history.update({ opened: true });
    }
    return history;
  }

  async trackClick(historyId) {
    const history = await campaignRepo.findHistoryById(historyId);
    if (!history) return null;
    await history.update({ opened: true, clicked: true });
    return history;
  }

  getTemplateCatalog() {
    return Object.entries(NEWSLETTER_EMAIL_TEMPLATE).map(([key, value]) => ({
      key,
      value,
      defaultContent: TEMPLATE_DEFAULTS[value] || '',
    }));
  }
}

export default new CampaignService();
