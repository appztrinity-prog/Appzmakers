import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { APPLICATION_STATUS } from '../constants/index.js';

class JobApplicationRepository extends BaseRepository {
  constructor() {
    const { JobApplication } = getModels();
    super(JobApplication);
  }

  getVacancyInclude() {
    const { Vacancy } = getModels();
    return {
      model: Vacancy,
      as: 'vacancy',
      attributes: [
        'id',
        'jobTitle',
        'slug',
        'department',
        'location',
        'employmentType',
        'workMode',
        'status',
      ],
      required: false,
    };
  }

  async findByIdWithVacancy(id) {
    return this.findById(id, {
      include: [this.getVacancyInclude()],
    });
  }

  async findByApplicationNumber(applicationNumber) {
    return this.findOne({
      where: { applicationNumber },
      include: [this.getVacancyInclude()],
    });
  }

  async findActiveByVacancyAndEmail(vacancyId, email, transaction = null) {
    return this.findOne({
      where: {
        vacancyId,
        email: String(email).trim().toLowerCase(),
      },
      transaction,
    });
  }

  /**
   * Count applications in a calendar year for APP-YYYY-###### generation.
   * Uses FOR UPDATE when transaction provided.
   */
  async countByYear(year, transaction = null) {
    const start = `${year}-01-01 00:00:00`;
    const end = `${year}-12-31 23:59:59`;
    return this.count({
      where: {
        createdAt: {
          [Op.between]: [start, end],
        },
      },
      paranoid: false,
      transaction,
    });
  }

  async getNextSequenceForYear(year, transaction = null) {
    const { JobApplication } = getModels();
    const prefix = `APP-${year}-`;

    const latest = await JobApplication.findOne({
      where: {
        applicationNumber: {
          [Op.like]: `${prefix}%`,
        },
      },
      order: [['application_number', 'DESC']],
      paranoid: false,
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });

    if (!latest?.applicationNumber) {
      return 1;
    }

    const parts = latest.applicationNumber.split('-');
    const seq = parseInt(parts[2], 10);
    return Number.isNaN(seq) ? 1 : seq + 1;
  }

  async search({
    search,
    status,
    vacancyId,
    experienceMin,
    experienceMax,
    location,
    dateFrom,
    dateTo,
    page = 1,
    limit = 10,
    sort = 'newest',
    order = 'DESC',
  } = {}) {
    const where = {};
    const andConditions = [];

    if (status) {
      where.status = status;
    }

    if (vacancyId) {
      where.vacancyId = parseInt(vacancyId, 10);
    }

    if (experienceMin !== undefined && experienceMin !== null && experienceMin !== '') {
      andConditions.push({
        experienceYears: { [Op.gte]: Number(experienceMin) },
      });
    }

    if (experienceMax !== undefined && experienceMax !== null && experienceMax !== '') {
      andConditions.push({
        experienceYears: { [Op.lte]: Number(experienceMax) },
      });
    }

    if (location && String(location).trim()) {
      where.currentLocation = {
        [Op.like]: `%${String(location).trim()}%`,
      };
    }

    if (dateFrom || dateTo) {
      const range = {};
      if (dateFrom) range[Op.gte] = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        range[Op.lte] = end;
      }
      where.appliedAt = range;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { applicationNumber: { [Op.like]: term } },
          { firstName: { [Op.like]: term } },
          { lastName: { [Op.like]: term } },
          { email: { [Op.like]: term } },
          { phone: { [Op.like]: term } },
          { '$vacancy.job_title$': { [Op.like]: term } },
          { '$vacancy.slug$': { [Op.like]: term } },
          Sequelize.where(
            Sequelize.fn(
              'CONCAT',
              Sequelize.col('JobApplication.first_name'),
              ' ',
              Sequelize.col('JobApplication.last_name')
            ),
            { [Op.like]: term }
          ),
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
        ['applied_at', 'DESC'],
        ['id', 'DESC'],
      ];
    } else if (sortKey === 'oldest') {
      orderClause = [
        ['applied_at', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (sortKey === 'experience') {
      orderClause = [
        ['experience_years', 'DESC'],
        ['applied_at', 'DESC'],
      ];
    } else if (
      sortKey === 'application_date' ||
      sortKey === 'applicationdate' ||
      sortKey === 'applied_at'
    ) {
      const sortDir = String(order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
      orderClause = [
        ['applied_at', sortDir],
        ['id', sortDir],
      ];
    } else {
      orderClause = [
        ['applied_at', 'DESC'],
        ['id', 'DESC'],
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    const include = [this.getVacancyInclude()];
    if (search && String(search).trim()) {
      include[0] = {
        ...this.getVacancyInclude(),
        required: false,
      };
    }

    const { rows, count } = await this.findAndCountAll({
      where,
      include,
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
    const { JobApplication } = getModels();
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [total, today, thisMonth, byStatus, perVacancy] = await Promise.all([
      this.count(),
      this.count({
        where: {
          appliedAt: { [Op.gte]: startOfDay },
        },
      }),
      this.count({
        where: {
          appliedAt: { [Op.gte]: startOfMonth },
        },
      }),
      JobApplication.findAll({
        attributes: [
          'status',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        ],
        group: ['status'],
        raw: true,
      }),
      JobApplication.findAll({
        attributes: [
          'vacancyId',
          [Sequelize.fn('COUNT', Sequelize.col('JobApplication.id')), 'count'],
        ],
        include: [
          {
            ...this.getVacancyInclude(),
            attributes: ['id', 'jobTitle', 'slug', 'department'],
          },
        ],
        group: [
          'JobApplication.vacancy_id',
          'vacancy.id',
          'vacancy.job_title',
          'vacancy.slug',
          'vacancy.department',
        ],
        order: [[Sequelize.literal('count'), 'DESC']],
        subQuery: false,
      }),
    ]);

    const statusBreakdown = Object.values(APPLICATION_STATUS).reduce(
      (acc, key) => {
        acc[key] = 0;
        return acc;
      },
      {}
    );

    byStatus.forEach((row) => {
      statusBreakdown[row.status] = parseInt(row.count, 10) || 0;
    });

    return {
      totalApplications: total,
      applicationsToday: today,
      applicationsThisMonth: thisMonth,
      applicationsByStatus: statusBreakdown,
      applicationsPerVacancy: perVacancy.map((row) => {
        const json = typeof row.toJSON === 'function' ? row.toJSON() : row;
        return {
          vacancyId: json.vacancyId,
          count: parseInt(json.count, 10) || 0,
          vacancy: json.vacancy || null,
        };
      }),
    };
  }
}

export default JobApplicationRepository;
