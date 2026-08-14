import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { NEWSLETTER_SUBSCRIBER_STATUS } from '../constants/index.js';

class NewsletterRepository extends BaseRepository {
  constructor() {
    const { NewsletterSubscriber } = getModels();
    super(NewsletterSubscriber);
  }

  async findByEmail(email) {
    return this.findOne({
      where: { email: String(email).trim().toLowerCase() },
    });
  }

  async findByVerificationToken(token) {
    return this.findOne({
      where: { verificationToken: token },
    });
  }

  async findActiveRecipients({ country, preferredLanguage, source } = {}) {
    const where = {
      status: NEWSLETTER_SUBSCRIBER_STATUS.SUBSCRIBED,
    };
    if (country) where.country = country;
    if (preferredLanguage) where.preferredLanguage = preferredLanguage;
    if (source) where.source = source;

    return this.findAll({
      where,
      order: [['id', 'ASC']],
    });
  }

  async search({
    search,
    status,
    isVerified,
    country,
    preferredLanguage,
    source,
    page = 1,
    limit = 10,
    sort = 'newest',
  } = {}) {
    const where = {};

    if (status) {
      const normalizedStatus = String(status).trim().toLowerCase();
      where.status =
        normalizedStatus === 'active'
          ? NEWSLETTER_SUBSCRIBER_STATUS.SUBSCRIBED
          : normalizedStatus;
    }
    if (country) where.country = country;
    if (preferredLanguage) where.preferredLanguage = preferredLanguage;
    if (source) where.source = source;
    if (isVerified !== undefined && isVerified !== null && isVerified !== '') {
      where.isVerified =
        isVerified === true ||
        isVerified === 'true' ||
        isVerified === '1' ||
        isVerified === 1;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { email: { [Op.like]: term } },
        { fullName: { [Op.like]: term } },
        { country: { [Op.like]: term } },
      ];
    }

    const sortKey = String(sort || 'newest').toLowerCase();
    let orderClause;
    if (sortKey === 'oldest') {
      orderClause = [
        ['created_at', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (
      sortKey === 'lastemailsent' ||
      sortKey === 'last_email_sent' ||
      sortKey === 'last-email-sent'
    ) {
      orderClause = [
        [Sequelize.literal('last_email_sent IS NULL'), 'ASC'],
        ['last_email_sent', 'DESC'],
        ['id', 'DESC'],
      ];
    } else {
      orderClause = [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const { rows, count } = await this.findAndCountAll({
      where,
      order: orderClause,
      limit: parsedLimit,
      offset: (parsedPage - 1) * parsedLimit,
    });

    return { rows, count, page: parsedPage, limit: parsedLimit };
  }

  async getDashboardStats() {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalSubscribers,
      activeSubscribers,
      unsubscribed,
      newSubscribersToday,
      monthlySubscribers,
      verifiedSubscribers,
      pendingVerification,
      blocked,
    ] = await Promise.all([
      this.count(),
      this.count({
        where: { status: NEWSLETTER_SUBSCRIBER_STATUS.SUBSCRIBED },
      }),
      this.count({
        where: { status: NEWSLETTER_SUBSCRIBER_STATUS.UNSUBSCRIBED },
      }),
      this.count({
        where: {
          created_at: { [Op.gte]: startOfDay },
        },
      }),
      this.count({
        where: {
          created_at: { [Op.gte]: startOfMonth },
        },
      }),
      this.count({ where: { isVerified: true } }),
      this.count({
        where: {
          status: NEWSLETTER_SUBSCRIBER_STATUS.PENDING_VERIFICATION,
        },
      }),
      this.count({
        where: { status: NEWSLETTER_SUBSCRIBER_STATUS.BLOCKED },
      }),
    ]);

    return {
      totalSubscribers,
      activeSubscribers,
      unsubscribed,
      newSubscribersToday,
      monthlySubscribers,
      verifiedSubscribers,
      pendingVerification,
      blocked,
    };
  }
}

export default NewsletterRepository;
