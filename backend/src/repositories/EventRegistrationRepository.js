import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { EVENT_REGISTRATION_STATUS } from '../constants/index.js';

class EventRegistrationRepository extends BaseRepository {
  constructor() {
    const { EventRegistration } = getModels();
    super(EventRegistration);
  }

  async findActiveByEventAndEmail(eventId, email) {
    return this.findOne({
      where: {
        eventId,
        email: String(email).trim().toLowerCase(),
        status: {
          [Op.ne]: EVENT_REGISTRATION_STATUS.CANCELLED,
        },
      },
    });
  }

  async findByEventAndEmailAny(eventId, email) {
    return this.findOne({
      where: {
        eventId,
        email: String(email).trim().toLowerCase(),
      },
      paranoid: false,
    });
  }

  async searchByEvent(
    eventId,
    { search, status, page = 1, limit = 20 } = {}
  ) {
    const where = { eventId };

    if (status) {
      where.status = status;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { fullName: { [Op.like]: term } },
        { email: { [Op.like]: term } },
        { company: { [Op.like]: term } },
        { phone: { [Op.like]: term } },
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (parsedPage - 1) * parsedLimit;

    const { rows, count } = await this.findAndCountAll({
      where,
      order: [
        ['registered_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: parsedLimit,
      offset,
    });

    return {
      rows,
      count,
      page: parsedPage,
      limit: parsedLimit,
    };
  }

  async countActive(eventId) {
    return this.count({
      where: {
        eventId,
        status: { [Op.ne]: EVENT_REGISTRATION_STATUS.CANCELLED },
      },
    });
  }
}

export default EventRegistrationRepository;
