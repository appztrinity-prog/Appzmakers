import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { EVENT_STATUS } from '../constants/index.js';

class EventRepository extends BaseRepository {
  constructor() {
    const { Event } = getModels();
    super(Event);
  }

  getDefaultIncludes() {
    const { EventSpeaker, EventSchedule } = getModels();
    return [
      {
        model: EventSpeaker,
        as: 'speakers',
        required: false,
        separate: true,
        order: [
          ['display_order', 'ASC'],
          ['id', 'ASC'],
        ],
      },
      {
        model: EventSchedule,
        as: 'schedules',
        required: false,
        separate: true,
        include: [
          {
            model: EventSpeaker,
            as: 'speaker',
            attributes: ['id', 'fullName', 'designation', 'company', 'photo'],
            required: false,
          },
        ],
        order: [
          ['display_order', 'ASC'],
          ['start_time', 'ASC'],
          ['id', 'ASC'],
        ],
      },
    ];
  }

  async findBySlug(slug, options = {}) {
    const { where: extraWhere, include, ...rest } = options;
    return this.findOne({
      ...rest,
      where: { slug, ...extraWhere },
      include: include ?? this.getDefaultIncludes(),
    });
  }

  async findByIdWithRelations(id) {
    return this.findById(id, {
      include: this.getDefaultIncludes(),
    });
  }

  async slugExists(slug, excludeId = null) {
    const where = { slug };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const count = await this.count({ where, paranoid: false });
    return count > 0;
  }

  async search({
    search,
    eventType,
    mode,
    status,
    isFeatured,
    city,
    country,
    timeframe, // upcoming | past
    publicOnly = false,
    page = 1,
    limit = 10,
    sort = 'upcoming',
    order = 'ASC',
  } = {}) {
    const where = {};
    const andConditions = [];
    const now = new Date();

    if (publicOnly) {
      where.status = EVENT_STATUS.PUBLISHED;
    } else if (status) {
      where.status = status;
    }

    if (eventType) {
      where.eventType = eventType;
    }

    if (mode) {
      where.mode = mode;
    }

    if (city && String(city).trim()) {
      where.city = { [Op.like]: `%${String(city).trim()}%` };
    }

    if (country && String(country).trim()) {
      where.country = { [Op.like]: `%${String(country).trim()}%` };
    }

    if (isFeatured !== undefined && isFeatured !== null && isFeatured !== '') {
      where.isFeatured =
        isFeatured === true ||
        isFeatured === 'true' ||
        isFeatured === '1' ||
        isFeatured === 1;
    }

    if (timeframe === 'upcoming') {
      andConditions.push({ startDate: { [Op.gte]: now } });
    } else if (timeframe === 'past') {
      andConditions.push({ endDate: { [Op.lt]: now } });
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { title: { [Op.like]: term } },
          { shortDescription: { [Op.like]: term } },
          { description: { [Op.like]: term } },
          { venueName: { [Op.like]: term } },
          { city: { [Op.like]: term } },
          { country: { [Op.like]: term } },
          { address: { [Op.like]: term } },
          { '$speakers.full_name$': { [Op.like]: term } },
        ],
      });
    }

    if (andConditions.length > 0) {
      where[Op.and] = andConditions;
    }

    const sortKey = String(sort || 'upcoming').toLowerCase();
    let orderClause;
    let attributes;
    let include = this.getDefaultIncludes();

    // For speaker search we need speakers joined (not separate)
    if (search && String(search).trim()) {
      const { EventSpeaker, EventSchedule } = getModels();
      include = [
        {
          model: EventSpeaker,
          as: 'speakers',
          required: false,
        },
        {
          model: EventSchedule,
          as: 'schedules',
          required: false,
          separate: true,
        },
      ];
    }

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
    } else if (sortKey === 'upcoming') {
      orderClause = [
        ['start_date', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (sortKey === 'most_popular' || sortKey === 'mostpopular') {
      attributes = {
        include: [
          [
            Sequelize.literal(
              `(SELECT COUNT(*) FROM event_registrations AS er
                WHERE er.event_id = Event.id
                AND er.deleted_at IS NULL
                AND er.status != 'cancelled')`
            ),
            'registrationCount',
          ],
        ],
      };
      orderClause = [
        [Sequelize.literal('registrationCount'), 'DESC'],
        ['start_date', 'ASC'],
      ];
    } else if (sortKey === 'featured') {
      orderClause = [
        ['is_featured', 'DESC'],
        ['start_date', 'ASC'],
      ];
    } else {
      orderClause = [
        ['start_date', String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC'],
        ['id', 'ASC'],
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    const options = {
      where,
      include,
      order: orderClause,
      limit: parsedLimit,
      offset,
      distinct: true,
      subQuery: false,
    };

    if (attributes) {
      options.attributes = attributes;
    }

    const { rows, count } = await this.findAndCountAll(options);
    return {
      rows,
      count,
      page: parsedPage,
      limit: parsedLimit,
    };
  }

  async adjustAvailableSeats(eventId, delta, transaction = null) {
    const event = await this.findById(eventId, { transaction, lock: true });
    if (!event) return null;
    const next = Math.max(0, (event.availableSeats || 0) + delta);
    await event.update({ availableSeats: next }, { transaction });
    return event;
  }
}

export default EventRepository;
