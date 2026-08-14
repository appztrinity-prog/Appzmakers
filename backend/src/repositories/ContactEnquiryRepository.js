import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import {
  ENQUIRY_STATUS,
  ENQUIRY_PRIORITY,
} from '../constants/index.js';

class ContactEnquiryRepository extends BaseRepository {
  constructor() {
    const { ContactEnquiry } = getModels();
    super(ContactEnquiry);
  }

  getDefaultIncludes() {
    const { Service, Admin } = getModels();
    return [
      {
        model: Service,
        as: 'service',
        attributes: ['id', 'title', 'slug'],
        required: false,
      },
      {
        model: Admin,
        as: 'assignee',
        attributes: ['id', 'fullName', 'email'],
        required: false,
      },
    ];
  }

  async findByIdWithRelations(id) {
    return this.findById(id, {
      include: this.getDefaultIncludes(),
    });
  }

  async findByEnquiryNumber(enquiryNumber) {
    return this.findOne({
      where: { enquiryNumber },
      include: this.getDefaultIncludes(),
    });
  }

  async findRecentDuplicate({ email, subject, message, withinMinutes = 30 }) {
    const since = new Date(Date.now() - withinMinutes * 60 * 1000);
    return this.findOne({
      where: {
        email: String(email).trim().toLowerCase(),
        subject: String(subject).trim(),
        message: String(message).trim(),
        created_at: { [Op.gte]: since },
      },
      order: [['created_at', 'DESC']],
    });
  }

  async getNextSequenceForYear(year, transaction = null) {
    const { ContactEnquiry } = getModels();
    const prefix = `ENQ-${year}-`;

    const latest = await ContactEnquiry.findOne({
      where: {
        enquiryNumber: { [Op.like]: `${prefix}%` },
      },
      order: [['enquiry_number', 'DESC']],
      paranoid: false,
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });

    if (!latest?.enquiryNumber) return 1;
    const seq = parseInt(latest.enquiryNumber.split('-')[2], 10);
    return Number.isNaN(seq) ? 1 : seq + 1;
  }

  async search({
    search,
    status,
    priority,
    assignedTo,
    source,
    dateFrom,
    dateTo,
    page = 1,
    limit = 10,
    sort = 'newest',
    order = 'DESC',
  } = {}) {
    const where = {};
    const andConditions = [];

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (source) where.source = source;
    if (assignedTo) where.assignedTo = parseInt(assignedTo, 10);

    if (dateFrom || dateTo) {
      const range = {};
      if (dateFrom) range[Op.gte] = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        range[Op.lte] = end;
      }
      where.created_at = range;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { enquiryNumber: { [Op.like]: term } },
          { fullName: { [Op.like]: term } },
          { email: { [Op.like]: term } },
          { phone: { [Op.like]: term } },
          { companyName: { [Op.like]: term } },
          { subject: { [Op.like]: term } },
        ],
      });
    }

    if (andConditions.length > 0) {
      where[Op.and] = andConditions;
    }

    const sortKey = String(sort || 'newest').toLowerCase();
    let orderClause;

    if (sortKey === 'newest') {
      orderClause = [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ];
    } else if (sortKey === 'oldest') {
      orderClause = [
        ['created_at', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (sortKey === 'priority') {
      orderClause = [
        [
          Sequelize.literal(
            `FIELD(\`ContactEnquiry\`.\`priority\`, 'urgent', 'high', 'medium', 'low')`
          ),
          'ASC',
        ],
        ['created_at', 'DESC'],
      ];
    } else if (sortKey === 'status') {
      orderClause = [
        ['status', 'ASC'],
        ['created_at', 'DESC'],
      ];
    } else {
      const sortDir = String(order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
      orderClause = [
        ['created_at', sortDir],
        ['id', sortDir],
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    const { rows, count } = await this.findAndCountAll({
      where,
      include: this.getDefaultIncludes(),
      order: orderClause,
      limit: parsedLimit,
      offset,
      distinct: true,
      subQuery: false,
    });

    return {
      rows,
      count,
      page: parsedPage,
      limit: parsedLimit,
    };
  }

  async findAllForExport(filters = {}) {
    const result = await this.search({
      ...filters,
      page: 1,
      limit: 10000,
    });
    return result.rows;
  }

  async getAnalytics() {
    const { ContactEnquiry } = getModels();
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [total, today, thisMonth, byStatus, byPriority, avgResponse, resolvedCount] =
      await Promise.all([
        this.count(),
        this.count({ where: { created_at: { [Op.gte]: startOfDay } } }),
        this.count({ where: { created_at: { [Op.gte]: startOfMonth } } }),
        ContactEnquiry.findAll({
          attributes: [
            'status',
            [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
          ],
          group: ['status'],
          raw: true,
        }),
        ContactEnquiry.findAll({
          attributes: [
            'priority',
            [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
          ],
          group: ['priority'],
          raw: true,
        }),
        ContactEnquiry.findOne({
          attributes: [
            [
              Sequelize.literal(
                'AVG(TIMESTAMPDIFF(SECOND, `created_at`, `replied_at`))'
              ),
              'avgSeconds',
            ],
          ],
          where: { repliedAt: { [Op.ne]: null } },
          raw: true,
        }),
        this.count({
          where: {
            resolvedAt: { [Op.ne]: null },
          },
        }),
      ]);

    const statusBreakdown = Object.values(ENQUIRY_STATUS).reduce((acc, key) => {
      acc[key] = 0;
      return acc;
    }, {});
    byStatus.forEach((row) => {
      statusBreakdown[row.status] = parseInt(row.count, 10) || 0;
    });

    const priorityBreakdown = Object.values(ENQUIRY_PRIORITY).reduce(
      (acc, key) => {
        acc[key] = 0;
        return acc;
      },
      {}
    );
    byPriority.forEach((row) => {
      priorityBreakdown[row.priority] = parseInt(row.count, 10) || 0;
    });

    const avgSeconds = avgResponse?.avgSeconds
      ? Number(avgResponse.avgSeconds)
      : 0;

    return {
      totalEnquiries: total,
      todaysEnquiries: today,
      monthlyEnquiries: thisMonth,
      enquiriesByStatus: statusBreakdown,
      enquiriesByPriority: priorityBreakdown,
      averageResponseTimeSeconds: Math.round(avgSeconds),
      averageResponseTimeHours:
        avgSeconds > 0 ? Number((avgSeconds / 3600).toFixed(2)) : 0,
      resolvedPercentage:
        total > 0
          ? Number(((resolvedCount / total) * 100).toFixed(2))
          : 0,
    };
  }
}

export default ContactEnquiryRepository;
