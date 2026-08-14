import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { CONSULTATION_STATUS } from '../constants/index.js';

class ConsultationRepository extends BaseRepository {
  constructor() {
    const { ConsultationBooking } = getModels();
    super(ConsultationBooking);
  }

  getDefaultIncludes() {
    const { Country, CountryManager } = getModels();
    return [
      {
        model: Country,
        as: 'country',
        attributes: [
          'id',
          'countryName',
          'countryCode',
          'timezone',
          'currency',
          'language',
        ],
      },
      {
        model: CountryManager,
        as: 'manager',
        attributes: [
          'id',
          'managerName',
          'email',
          'phone',
          'whatsappNumber',
          'googleCalendarEmail',
          'designation',
          'isPrimary',
        ],
        required: false,
      },
    ];
  }

  async findByIdWithRelations(id) {
    return this.findById(id, {
      include: this.getDefaultIncludes(),
    });
  }

  async findByBookingNumber(bookingNumber) {
    return this.findOne({
      where: { bookingNumber },
      include: this.getDefaultIncludes(),
    });
  }

  async getNextSequenceForYear(year, transaction = null) {
    const { ConsultationBooking } = getModels();
    const prefix = `CONS-${year}-`;

    const latest = await ConsultationBooking.findOne({
      where: { bookingNumber: { [Op.like]: `${prefix}%` } },
      order: [['booking_number', 'DESC']],
      paranoid: false,
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });

    if (!latest?.bookingNumber) return 1;
    const seq = parseInt(latest.bookingNumber.split('-')[2], 10);
    return Number.isNaN(seq) ? 1 : seq + 1;
  }

  async search({
    search,
    countryId,
    managerId,
    status,
    consultationType,
    meetingPlatform,
    dateFrom,
    dateTo,
    page = 1,
    limit = 10,
    sort = 'newest',
  } = {}) {
    const where = {};
    const andConditions = [];

    if (countryId) where.countryId = parseInt(countryId, 10);
    if (managerId) where.managerId = parseInt(managerId, 10);
    if (status) where.status = status;
    if (consultationType) where.consultationType = consultationType;
    if (meetingPlatform) where.meetingPlatform = meetingPlatform;

    if (dateFrom || dateTo) {
      const range = {};
      if (dateFrom) range[Op.gte] = dateFrom;
      if (dateTo) range[Op.lte] = dateTo;
      where.preferredDate = range;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { bookingNumber: { [Op.like]: term } },
          { fullName: { [Op.like]: term } },
          { email: { [Op.like]: term } },
          { companyName: { [Op.like]: term } },
          { phone: { [Op.like]: term } },
          { '$country.country_name$': { [Op.like]: term } },
          { '$manager.manager_name$': { [Op.like]: term } },
        ],
      });
    }

    if (andConditions.length > 0) where[Op.and] = andConditions;

    const sortKey = String(sort || 'newest').toLowerCase();
    let orderClause;
    if (sortKey === 'oldest') {
      orderClause = [
        ['created_at', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (sortKey === 'date') {
      orderClause = [
        ['preferred_date', 'ASC'],
        ['preferred_time', 'ASC'],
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
      include: this.getDefaultIncludes(),
      order: orderClause,
      limit: parsedLimit,
      offset: (parsedPage - 1) * parsedLimit,
      distinct: true,
      subQuery: false,
    });

    return { rows, count, page: parsedPage, limit: parsedLimit };
  }

  async getDashboardStats() {
    const { ConsultationBooking } = getModels();
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const todayStr = startOfDay.toISOString().slice(0, 10);

    const [
      todays,
      upcoming,
      pending,
      confirmed,
      completed,
      cancelled,
      byCountry,
      byManager,
      recent,
    ] = await Promise.all([
      this.count({
        where: { preferredDate: todayStr },
      }),
      this.count({
        where: {
          preferredDate: { [Op.gte]: todayStr },
          status: {
            [Op.in]: [
              CONSULTATION_STATUS.PENDING,
              CONSULTATION_STATUS.ASSIGNED,
              CONSULTATION_STATUS.CONFIRMED,
              CONSULTATION_STATUS.RESCHEDULED,
            ],
          },
        },
      }),
      this.count({ where: { status: CONSULTATION_STATUS.PENDING } }),
      this.count({ where: { status: CONSULTATION_STATUS.CONFIRMED } }),
      this.count({ where: { status: CONSULTATION_STATUS.COMPLETED } }),
      this.count({ where: { status: CONSULTATION_STATUS.CANCELLED } }),
      ConsultationBooking.findAll({
        attributes: [
          'countryId',
          [Sequelize.fn('COUNT', Sequelize.col('ConsultationBooking.id')), 'count'],
        ],
        include: [
          {
            model: getModels().Country,
            as: 'country',
            attributes: ['id', 'countryName', 'countryCode'],
          },
        ],
        group: ['ConsultationBooking.country_id', 'country.id'],
        order: [[Sequelize.literal('count'), 'DESC']],
        subQuery: false,
        limit: 20,
      }),
      ConsultationBooking.findAll({
        attributes: [
          'managerId',
          [Sequelize.fn('COUNT', Sequelize.col('ConsultationBooking.id')), 'count'],
        ],
        include: [
          {
            model: getModels().CountryManager,
            as: 'manager',
            attributes: ['id', 'managerName', 'email'],
            required: false,
          },
        ],
        where: { managerId: { [Op.ne]: null } },
        group: ['ConsultationBooking.manager_id', 'manager.id'],
        order: [[Sequelize.literal('count'), 'DESC']],
        subQuery: false,
        limit: 20,
      }),
      this.findAll({
        include: this.getDefaultIncludes(),
        order: [
          ['created_at', 'DESC'],
          ['id', 'DESC'],
        ],
        limit: 10,
      }),
    ]);

    return {
      todaysConsultations: todays,
      upcomingConsultations: upcoming,
      pending,
      confirmed,
      completed,
      cancelled,
      countryWiseStatistics: byCountry.map((row) => {
        const json = typeof row.toJSON === 'function' ? row.toJSON() : row;
        return {
          countryId: json.countryId,
          count: parseInt(json.count, 10) || 0,
          country: json.country || null,
        };
      }),
      managerWiseStatistics: byManager.map((row) => {
        const json = typeof row.toJSON === 'function' ? row.toJSON() : row;
        return {
          managerId: json.managerId,
          count: parseInt(json.count, 10) || 0,
          manager: json.manager || null,
        };
      }),
      recentBookings: recent.map((r) =>
        typeof r.toJSON === 'function' ? r.toJSON() : r
      ),
    };
  }
}

export default ConsultationRepository;
