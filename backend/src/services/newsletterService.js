import NewsletterRepository from '../repositories/NewsletterRepository.js';
import CampaignRepository from '../repositories/CampaignRepository.js';
import { logActivity } from './activityLogService.js';
import {
  sendNewsletterConfirmationEmail,
  sendNewsletterEmail,
} from './emailService.js';
import { generateResetToken } from '../utils/password.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { env } from '../config/env.js';
import {
  HTTP_STATUS,
  NEWSLETTER_SUBSCRIBER_STATUS,
  NEWSLETTER_SOURCE,
  NEWSLETTER_CAMPAIGN_STATUS,
  NEWSLETTER_EMAIL_TEMPLATE,
  NEWSLETTER_DELIVERY_STATUS,
} from '../constants/index.js';
import logger from '../utils/logger.js';
import ExcelJS from 'exceljs';

const newsletterRepo = new NewsletterRepository();
const campaignRepo = new CampaignRepository();

const stripHtml = (value = '') =>
  String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim();

const sanitizeText = (value, maxLen = 5000) =>
  stripHtml(value).slice(0, maxLen);

const formatSubscriber = (record) => {
  if (!record) return null;
  const data =
    typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  delete data.verificationToken;
  return data;
};

const formatSubscriberAdmin = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const csvEscape = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
};

let sendingLock = false;

class NewsletterService {
  buildUnsubscribeUrl(token) {
    if (!token) return env.app.frontendUrl;
    return `${env.app.apiUrl}/api/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
  }

  async ensureUnsubscribeToken(subscriber) {
    if (subscriber.verificationToken) return subscriber.verificationToken;
    const token = generateResetToken();
    await subscriber.update({ verificationToken: token });
    return token;
  }

  async subscribe(payload, meta = {}) {
    const email = String(payload.email || '')
      .trim()
      .toLowerCase();
    const fullName = sanitizeText(payload.fullName || '', 150) || null;
    const country = sanitizeText(payload.country || '', 100) || null;
    const preferredLanguage =
      sanitizeText(payload.preferredLanguage || 'en', 50) || 'en';
    const source = payload.source || NEWSLETTER_SOURCE.FOOTER;

    if (!email) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!Object.values(NEWSLETTER_SOURCE).includes(source)) {
      throw new AppError('Invalid source', HTTP_STATUS.BAD_REQUEST);
    }

    const existing = await newsletterRepo.findByEmail(email);

    if (existing) {
      if (existing.status === NEWSLETTER_SUBSCRIBER_STATUS.BLOCKED) {
        throw new AppError(
          'This email cannot subscribe to the newsletter',
          HTTP_STATUS.FORBIDDEN
        );
      }

      if (existing.status === NEWSLETTER_SUBSCRIBER_STATUS.SUBSCRIBED) {
        throw new AppError(
          'You are already subscribed to our newsletter.',
          HTTP_STATUS.CONFLICT
        );
      }

      const token = existing.verificationToken || generateResetToken();
      await existing.update({
        fullName: fullName || existing.fullName,
        country: country || existing.country,
        preferredLanguage,
        source,
        status: NEWSLETTER_SUBSCRIBER_STATUS.SUBSCRIBED,
        verificationToken: token,
        isVerified: true,
        subscribedAt: new Date(),
        unsubscribedAt: null,
      });

      const refreshed = await newsletterRepo.findById(existing.id);
      const withToken = formatSubscriberAdmin(refreshed);

      sendNewsletterConfirmationEmail(withToken).catch((err) =>
        logger.error('Newsletter confirmation email failed:', err.message)
      );

      await logActivity({
        adminId: null,
        action: 'newsletter.resubscribed',
        entityType: 'NewsletterSubscriber',
        entityId: existing.id,
        details: { email },
        ipAddress: meta.ip,
      });

      return {
        email: withToken.email,
        status: withToken.status,
        reactivated: true,
        message: 'Thank you for subscribing to our newsletter!',
      };
    }

    const token = generateResetToken();
    const created = await newsletterRepo.create({
      email,
      fullName,
      country,
      preferredLanguage,
      source,
      status: NEWSLETTER_SUBSCRIBER_STATUS.SUBSCRIBED,
      verificationToken: token,
      isVerified: true,
      subscribedAt: new Date(),
      unsubscribedAt: null,
    });

    const withToken = formatSubscriberAdmin(created);

    sendNewsletterConfirmationEmail(withToken).catch((err) =>
      logger.error('Newsletter confirmation email failed:', err.message)
    );

    await logActivity({
      adminId: null,
      action: 'newsletter.subscriber_added',
      entityType: 'NewsletterSubscriber',
      entityId: created.id,
      details: { email, source },
      ipAddress: meta.ip,
    });

    logger.info(`Newsletter subscriber added #${created.id}: ${email}`);

    return {
      email: withToken.email,
      status: withToken.status,
      reactivated: false,
      message: 'Thank you for subscribing to our newsletter!',
    };
  }

  async verify(token, meta = {}) {
    if (!token) {
      throw new AppError(
        'Verification token is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const subscriber = await newsletterRepo.findByVerificationToken(token);
    if (!subscriber) {
      throw new AppError(
        'Invalid or expired verification token',
        HTTP_STATUS.NOT_FOUND
      );
    }

    if (
      subscriber.status === NEWSLETTER_SUBSCRIBER_STATUS.SUBSCRIBED &&
      subscriber.isVerified
    ) {
      return formatSubscriber(subscriber);
    }

    if (subscriber.status === NEWSLETTER_SUBSCRIBER_STATUS.BLOCKED) {
      throw new AppError(
        'This email cannot subscribe to the newsletter',
        HTTP_STATUS.FORBIDDEN
      );
    }

    await subscriber.update({
      status: NEWSLETTER_SUBSCRIBER_STATUS.SUBSCRIBED,
      isVerified: true,
      subscribedAt: new Date(),
      unsubscribedAt: null,
    });

    const refreshed = await newsletterRepo.findById(subscriber.id);
    const adminView = formatSubscriberAdmin(refreshed);

    sendNewsletterWelcomeEmail(adminView).catch((err) =>
      logger.error('Newsletter welcome email failed:', err.message)
    );

    await logActivity({
      adminId: null,
      action: 'newsletter.subscriber_verified',
      entityType: 'NewsletterSubscriber',
      entityId: subscriber.id,
      details: { email: subscriber.email },
      ipAddress: meta.ip,
    });

    logger.info(`Newsletter verified #${subscriber.id}: ${subscriber.email}`);

    return formatSubscriber(refreshed);
  }

  async unsubscribe({ email, token }, meta = {}) {
    let subscriber = null;

    if (token) {
      subscriber = await newsletterRepo.findByVerificationToken(token);
    } else if (email) {
      subscriber = await newsletterRepo.findByEmail(email);
    }

    if (!subscriber) {
      throw new AppError('Subscriber not found', HTTP_STATUS.NOT_FOUND);
    }

    if (subscriber.status === NEWSLETTER_SUBSCRIBER_STATUS.UNSUBSCRIBED) {
      return formatSubscriber(subscriber);
    }

    await subscriber.update({
      status: NEWSLETTER_SUBSCRIBER_STATUS.UNSUBSCRIBED,
      unsubscribedAt: new Date(),
    });

    const refreshed = await newsletterRepo.findById(subscriber.id);

    await logActivity({
      adminId: null,
      action: 'newsletter.subscriber_unsubscribed',
      entityType: 'NewsletterSubscriber',
      entityId: subscriber.id,
      details: { email: subscriber.email },
      ipAddress: meta.ip,
    });

    logger.info(
      `Newsletter unsubscribed #${subscriber.id}: ${subscriber.email}`
    );

    return formatSubscriber(refreshed);
  }

  async getSubscribers(query = {}) {
    const normalized = {
      ...query,
      preferredLanguage: query.preferredLanguage || query.language,
    };
    const result = await newsletterRepo.search(normalized);
    return {
      subscribers: result.rows.map(formatSubscriberAdmin),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getSubscriberById(id) {
    const record = await newsletterRepo.findById(id);
    if (!record) {
      throw new AppError('Subscriber not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatSubscriberAdmin(record);
  }

  async deleteSubscriber(id, admin, meta = {}) {
    const record = await newsletterRepo.findById(id);
    if (!record) {
      throw new AppError('Subscriber not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatSubscriberAdmin(record);
    await record.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'newsletter.subscriber_deleted',
      entityType: 'NewsletterSubscriber',
      entityId: id,
      details: { email: snapshot.email },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async unsubscribeById(id, admin, meta = {}) {
    const record = await newsletterRepo.findById(id);
    if (!record) {
      throw new AppError('Subscriber not found', HTTP_STATUS.NOT_FOUND);
    }

    if (record.status === NEWSLETTER_SUBSCRIBER_STATUS.UNSUBSCRIBED) {
      return formatSubscriberAdmin(record);
    }

    await record.update({
      status: NEWSLETTER_SUBSCRIBER_STATUS.UNSUBSCRIBED,
      unsubscribedAt: new Date(),
    });

    await logActivity({
      adminId: admin?.id,
      action: 'newsletter.subscriber_unsubscribed',
      entityType: 'NewsletterSubscriber',
      entityId: id,
      details: { email: record.email, by: 'admin' },
      ipAddress: meta.ip,
    });

    return formatSubscriberAdmin(await newsletterRepo.findById(id));
  }

  async sendNewsletter({ subject, message }, admin, meta = {}) {
    const cleanSubject = sanitizeText(subject || '', 255);
    const cleanMessage = sanitizeText(message || '', 20000);

    if (!cleanSubject) {
      throw new AppError('Subject is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (cleanSubject.length < 3) {
      throw new AppError(
        'Subject must be at least 3 characters',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!cleanMessage) {
      throw new AppError('Message is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (cleanMessage.length < 10) {
      throw new AppError(
        'Message must be at least 10 characters',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    if (sendingLock) {
      throw new AppError(
        'A newsletter is already being sent. Please wait.',
        HTTP_STATUS.CONFLICT
      );
    }

    sendingLock = true;
    try {
      const recipients = await newsletterRepo.findActiveRecipients();
      if (!recipients.length) {
        throw new AppError(
          'There are no active subscribers to send this newsletter to.',
          HTTP_STATUS.BAD_REQUEST
        );
      }

      const campaign = await campaignRepo.create({
        campaignName: cleanSubject,
        subject: cleanSubject,
        emailTemplate: NEWSLETTER_EMAIL_TEMPLATE.CUSTOM,
        emailContent: cleanMessage,
        status: NEWSLETTER_CAMPAIGN_STATUS.SENDING,
        createdBy: admin?.id || null,
        totalRecipients: recipients.length,
      });

      let successful = 0;
      let failed = 0;

      for (const subscriber of recipients) {
        const token = await this.ensureUnsubscribeToken(subscriber);
        const unsubscribeUrl = this.buildUnsubscribeUrl(token);

        const historyRows = await campaignRepo.createHistory([
          {
            campaignId: campaign.id,
            subscriberId: subscriber.id,
            email: subscriber.email,
            deliveryStatus: NEWSLETTER_DELIVERY_STATUS.PENDING,
            opened: false,
            clicked: false,
          },
        ]);
        const historyRow = historyRows[0];

        try {
          const result = await sendNewsletterEmail({
            to: subscriber.email,
            subject: cleanSubject,
            message: cleanMessage,
            unsubscribeUrl,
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
            logger.error(
              `Newsletter send skipped/failed for ${subscriber.email}: ${result.error || 'SMTP not configured or send failed'}`
            );
          }
        } catch (error) {
          failed += 1;
          logger.error(
            `Newsletter send failed for ${subscriber.email}:`,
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
        totalRecipients: recipients.length,
        successfulDeliveries: successful,
        failedDeliveries: failed,
      });

      await logActivity({
        adminId: admin?.id,
        action: 'newsletter.sent',
        entityType: 'NewsletterCampaign',
        entityId: campaign.id,
        details: {
          subject: cleanSubject,
          totalRecipients: recipients.length,
          successful,
          failed,
        },
        ipAddress: meta.ip,
      });

      logger.info(
        `Newsletter sent #${campaign.id}: ${successful}/${recipients.length} delivered, ${failed} failed`
      );

      return {
        campaignId: campaign.id,
        subject: cleanSubject,
        totalRecipients: recipients.length,
        successful,
        failed,
        message:
          failed === 0
            ? `Newsletter sent successfully to ${successful} subscriber${successful === 1 ? '' : 's'}.`
            : `Newsletter sending completed. ${successful} sent successfully, ${failed} failed.`,
      };
    } finally {
      sendingLock = false;
    }
  }

  async exportSubscribers(query = {}) {
    const format = String(query.format || 'csv').toLowerCase();
    const result = await newsletterRepo.search({
      ...query,
      page: 1,
      limit: 10000,
    });
    const rows = result.rows.map(formatSubscriberAdmin);

    if (format === 'excel' || format === 'xlsx') {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Subscribers');
      sheet.columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Full Name', key: 'fullName', width: 25 },
        { header: 'Country', key: 'country', width: 20 },
        { header: 'Language', key: 'preferredLanguage', width: 12 },
        { header: 'Source', key: 'source', width: 15 },
        { header: 'Status', key: 'status', width: 20 },
        { header: 'Verified', key: 'isVerified', width: 12 },
        { header: 'Subscribed At', key: 'subscribedAt', width: 22 },
        { header: 'Unsubscribed At', key: 'unsubscribedAt', width: 22 },
        { header: 'Last Email Sent', key: 'lastEmailSent', width: 22 },
        { header: 'Created At', key: 'createdAt', width: 22 },
      ];
      rows.forEach((row) => sheet.addRow(row));

      const buffer = await workbook.xlsx.writeBuffer();
      return {
        contentType:
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        filename: 'newsletter-subscribers.xlsx',
        body: Buffer.from(buffer),
      };
    }

    const header = [
      'ID',
      'Email',
      'Full Name',
      'Country',
      'Language',
      'Source',
      'Status',
      'Verified',
      'Subscribed At',
      'Unsubscribed At',
      'Last Email Sent',
      'Created At',
    ];
    const csvRows = rows.map((d) =>
      [
        d.id,
        d.email,
        d.fullName,
        d.country,
        d.preferredLanguage,
        d.source,
        d.status,
        d.isVerified,
        d.subscribedAt,
        d.unsubscribedAt,
        d.lastEmailSent,
        d.createdAt,
      ]
        .map(csvEscape)
        .join(',')
    );

    return {
      contentType: 'text/csv',
      filename: 'newsletter-subscribers.csv',
      body: [header.join(','), ...csvRows].join('\n'),
    };
  }

  async getDashboard() {
    const subscriberStats = await newsletterRepo.getDashboardStats();

    return {
      ...subscriberStats,
      totalSubscribers: subscriberStats.totalSubscribers,
      activeSubscribers: subscriberStats.activeSubscribers,
      unsubscribed: subscriberStats.unsubscribed,
    };
  }

  async getStats() {
    const stats = await newsletterRepo.getDashboardStats();
    return {
      totalSubscribers: stats.totalSubscribers,
      activeSubscribers: stats.activeSubscribers,
      unsubscribed: stats.unsubscribed,
    };
  }

  buildOpenPixelUrl(historyId) {
    const base = env.app.apiUrl || `http://localhost:${env.port}`;
    return `${base}/api/newsletter/track/open/${historyId}`;
  }
}

export default new NewsletterService();
