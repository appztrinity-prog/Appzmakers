import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import {
  QUOTATION_STATUS,
  QUOTATION_PRIORITY,
} from '../constants/index.js';

class QuotationRepository extends BaseRepository {
  constructor() {
    const { QuotationRequest } = getModels();
    super(QuotationRequest);
  }

  getDefaultIncludes() {
    const { Admin } = getModels();
    return [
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

  async findByQuotationNumber(quotationNumber) {
    return this.findOne({
      where: { quotationNumber },
      include: this.getDefaultIncludes(),
    });
  }

  async getNextSequenceForYear(year, transaction = null) {
    const { QuotationRequest } = getModels();
    const prefix = `QT-${year}-`;

    const latest = await QuotationRequest.findOne({
      where: {
        quotationNumber: { [Op.like]: `${prefix}%` },
      },
      order: [['quotation_number', 'DESC']],
      paranoid: false,
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });

    if (!latest?.quotationNumber) return 1;
    const seq = parseInt(latest.quotationNumber.split('-')[2], 10);
    return Number.isNaN(seq) ? 1 : seq + 1;
  }

  async search({
    search,
    status,
    priority,
    projectCategory,
    budgetMin,
    budgetMax,
    assignedTo,
    page = 1,
    limit = 10,
    sort = 'newest',
    order = 'DESC',
  } = {}) {
    const where = {};
    const andConditions = [];

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (projectCategory) where.projectCategory = projectCategory;
    if (assignedTo) where.assignedTo = parseInt(assignedTo, 10);

    if (budgetMin !== undefined && budgetMin !== null && budgetMin !== '') {
      andConditions.push({ budget: { [Op.gte]: Number(budgetMin) } });
    }
    if (budgetMax !== undefined && budgetMax !== null && budgetMax !== '') {
      andConditions.push({ budget: { [Op.lte]: Number(budgetMax) } });
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { quotationNumber: { [Op.like]: term } },
          { fullName: { [Op.like]: term } },
          { email: { [Op.like]: term } },
          { phone: { [Op.like]: term } },
          { companyName: { [Op.like]: term } },
          { projectTitle: { [Op.like]: term } },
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
            `FIELD(\`QuotationRequest\`.\`priority\`, 'urgent', 'high', 'medium', 'low')`
          ),
          'ASC',
        ],
        ['created_at', 'DESC'],
      ];
    } else if (sortKey === 'budget') {
      orderClause = [
        ['budget', 'DESC'],
        ['id', 'DESC'],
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

  async getDashboardStats() {
    const { QuotationRequest } = getModels();
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const pendingStatuses = [
      QUOTATION_STATUS.SUBMITTED,
      QUOTATION_STATUS.UNDER_REVIEW,
      QUOTATION_STATUS.NEED_MORE_INFORMATION,
      QUOTATION_STATUS.QUOTATION_PREPARED,
      QUOTATION_STATUS.QUOTATION_SENT,
      QUOTATION_STATUS.NEGOTIATION,
    ];

    const [
      total,
      today,
      thisMonth,
      pending,
      approved,
      rejected,
      revenueRow,
      byStatus,
      byPriority,
    ] = await Promise.all([
      this.count(),
      this.count({ where: { created_at: { [Op.gte]: startOfDay } } }),
      this.count({ where: { created_at: { [Op.gte]: startOfMonth } } }),
      this.count({
        where: { status: { [Op.in]: pendingStatuses } },
      }),
      this.count({ where: { status: QUOTATION_STATUS.APPROVED } }),
      this.count({ where: { status: QUOTATION_STATUS.REJECTED } }),
      QuotationRequest.findOne({
        attributes: [
          [
            Sequelize.fn(
              'COALESCE',
              Sequelize.fn('SUM', Sequelize.col('estimated_cost')),
              0
            ),
            'revenueEstimate',
          ],
        ],
        where: {
          status: {
            [Op.in]: [
              QUOTATION_STATUS.APPROVED,
              QUOTATION_STATUS.QUOTATION_SENT,
              QUOTATION_STATUS.NEGOTIATION,
            ],
          },
        },
        raw: true,
      }),
      QuotationRequest.findAll({
        attributes: [
          'status',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        ],
        group: ['status'],
        raw: true,
      }),
      QuotationRequest.findAll({
        attributes: [
          'priority',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        ],
        group: ['priority'],
        raw: true,
      }),
    ]);

    const statusBreakdown = Object.values(QUOTATION_STATUS).reduce(
      (acc, key) => {
        acc[key] = 0;
        return acc;
      },
      {}
    );
    byStatus.forEach((row) => {
      statusBreakdown[row.status] = parseInt(row.count, 10) || 0;
    });

    const priorityBreakdown = Object.values(QUOTATION_PRIORITY).reduce(
      (acc, key) => {
        acc[key] = 0;
        return acc;
      },
      {}
    );
    byPriority.forEach((row) => {
      priorityBreakdown[row.priority] = parseInt(row.count, 10) || 0;
    });

    return {
      totalQuotations: total,
      todaysQuotations: today,
      monthlyQuotations: thisMonth,
      pendingQuotations: pending,
      approvedQuotations: approved,
      rejectedQuotations: rejected,
      revenueEstimate: Number(revenueRow?.revenueEstimate || 0),
      quotationsByStatus: statusBreakdown,
      quotationsByPriority: priorityBreakdown,
    };
  }
}

export default QuotationRepository;
