import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { NEWSLETTER_CAMPAIGN_STATUS } from '../constants/index.js';

class CampaignRepository extends BaseRepository {
  constructor() {
    const { NewsletterCampaign } = getModels();
    super(NewsletterCampaign);
  }

  getDefaultIncludes() {
    const { Admin, NewsletterHistory } = getModels();
    return [
      {
        model: Admin,
        as: 'creator',
        attributes: ['id', 'fullName', 'email'],
        required: false,
      },
      {
        model: NewsletterHistory,
        as: 'history',
        required: false,
        limit: 20,
        separate: true,
        order: [['id', 'DESC']],
      },
    ];
  }

  async findByIdWithRelations(id) {
    return this.findById(id, {
      include: this.getDefaultIncludes(),
    });
  }

  async findDueScheduled(now = new Date()) {
    return this.findAll({
      where: {
        status: NEWSLETTER_CAMPAIGN_STATUS.SCHEDULED,
        scheduledAt: { [Op.lte]: now },
      },
      order: [['scheduled_at', 'ASC']],
      limit: 10,
    });
  }

  async search({
    search,
    status,
    page = 1,
    limit = 10,
    sort = 'newest',
  } = {}) {
    const where = {};
    if (status) where.status = status;

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { campaignName: { [Op.like]: term } },
        { subject: { [Op.like]: term } },
      ];
    }

    const sortKey = String(sort || 'newest').toLowerCase();
    const orderClause =
      sortKey === 'oldest'
        ? [
            ['created_at', 'ASC'],
            ['id', 'ASC'],
          ]
        : [
            ['created_at', 'DESC'],
            ['id', 'DESC'],
          ];

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const { rows, count } = await this.findAndCountAll({
      where,
      include: [
        {
          model: getModels().Admin,
          as: 'creator',
          attributes: ['id', 'fullName', 'email'],
          required: false,
        },
      ],
      order: orderClause,
      limit: parsedLimit,
      offset: (parsedPage - 1) * parsedLimit,
      distinct: true,
    });

    return { rows, count, page: parsedPage, limit: parsedLimit };
  }

  async getCampaignAnalytics() {
    const { NewsletterCampaign, NewsletterHistory } = getModels();

    const [campaignsSent, totals, openStats, deliveryStats] =
      await Promise.all([
        this.count({
          where: { status: NEWSLETTER_CAMPAIGN_STATUS.COMPLETED },
        }),
        NewsletterCampaign.findOne({
          attributes: [
            [
              Sequelize.fn(
                'COALESCE',
                Sequelize.fn('SUM', Sequelize.col('total_recipients')),
                0
              ),
              'totalRecipients',
            ],
            [
              Sequelize.fn(
                'COALESCE',
                Sequelize.fn('SUM', Sequelize.col('successful_deliveries')),
                0
              ),
              'successfulDeliveries',
            ],
            [
              Sequelize.fn(
                'COALESCE',
                Sequelize.fn('SUM', Sequelize.col('failed_deliveries')),
                0
              ),
              'failedDeliveries',
            ],
          ],
          raw: true,
        }),
        NewsletterHistory.findOne({
          attributes: [
            [Sequelize.fn('COUNT', Sequelize.col('id')), 'total'],
            [
              Sequelize.fn(
                'SUM',
                Sequelize.literal('CASE WHEN opened = 1 THEN 1 ELSE 0 END')
              ),
              'opened',
            ],
            [
              Sequelize.fn(
                'SUM',
                Sequelize.literal('CASE WHEN clicked = 1 THEN 1 ELSE 0 END')
              ),
              'clicked',
            ],
          ],
          raw: true,
        }),
        NewsletterHistory.findOne({
          attributes: [
            [Sequelize.fn('COUNT', Sequelize.col('id')), 'total'],
            [
              Sequelize.fn(
                'SUM',
                Sequelize.literal(
                  "CASE WHEN delivery_status = 'sent' THEN 1 ELSE 0 END"
                )
              ),
              'sent',
            ],
          ],
          raw: true,
        }),
      ]);

    const successful = parseInt(totals?.successfulDeliveries, 10) || 0;
    const failed = parseInt(totals?.failedDeliveries, 10) || 0;
    const deliveredTotal = successful + failed;
    const historyTotal = parseInt(openStats?.total, 10) || 0;
    const opened = parseInt(openStats?.opened, 10) || 0;
    const clicked = parseInt(openStats?.clicked, 10) || 0;
    const sentCount = parseInt(deliveryStats?.sent, 10) || 0;

    return {
      campaignsSent,
      totalRecipients: parseInt(totals?.totalRecipients, 10) || 0,
      successfulDeliveries: successful,
      failedDeliveries: failed,
      deliverySuccessRate:
        deliveredTotal > 0
          ? Number(((successful / deliveredTotal) * 100).toFixed(2))
          : 0,
      openRate:
        historyTotal > 0
          ? Number(((opened / historyTotal) * 100).toFixed(2))
          : 0,
      clickRate:
        historyTotal > 0
          ? Number(((clicked / historyTotal) * 100).toFixed(2))
          : 0,
      emailsSent: sentCount,
      emailsOpened: opened,
      emailsClicked: clicked,
    };
  }

  async createHistory(records, options = {}) {
    const { NewsletterHistory } = getModels();
    return NewsletterHistory.bulkCreate(records, options);
  }

  async updateHistory(id, data) {
    const { NewsletterHistory } = getModels();
    const record = await NewsletterHistory.findByPk(id);
    if (!record) return null;
    return record.update(data);
  }

  async findHistoryById(id) {
    const { NewsletterHistory } = getModels();
    return NewsletterHistory.findByPk(id);
  }
}

export default CampaignRepository;
