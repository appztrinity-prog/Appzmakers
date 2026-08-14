import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { FAQ_STATUS } from '../constants/index.js';
import { getPagination } from '../utils/pagination.js';

class FaqRepository extends BaseRepository {
  constructor() {
    const { Faq } = getModels();
    super(Faq);
  }

  async search({
    search,
    status,
    section,
    isFeatured,
    publicOnly = false,
    page = 1,
    limit = 20,
    sort = 'display_order',
    order = 'ASC',
  } = {}) {
    const where = {};
    const andConditions = [];

    if (publicOnly) {
      where.status = FAQ_STATUS.PUBLISHED;
    } else if (status) {
      where.status = status;
    }

    if (section) {
      if (publicOnly) {
        andConditions.push({
          [Op.or]: [{ section }, { section: 'all' }],
        });
      } else {
        where.section = section;
      }
    }

    if (isFeatured !== undefined && isFeatured !== null && isFeatured !== '') {
      where.isFeatured =
        isFeatured === true ||
        isFeatured === 'true' ||
        isFeatured === '1' ||
        isFeatured === 1;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { question: { [Op.like]: term } },
          { answer: { [Op.like]: term } },
        ],
      });
    }

    if (andConditions.length > 0) {
      where[Op.and] = andConditions;
    }

    const { page: p, limit: l, offset } = getPagination(page, limit);
    const dir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const sortKey = String(sort || 'display_order').toLowerCase();
    const sortMap = {
      display_order: 'display_order',
      displayorder: 'display_order',
      question: 'question',
      section: 'section',
      status: 'status',
      created_at: 'created_at',
      createdat: 'created_at',
    };
    const sortField = sortMap[sortKey.replace(/-/g, '_')] || 'display_order';

    const { rows, count } = await this.findAndCountAll({
      where,
      order: [
        [sortField, dir],
        ['id', 'ASC'],
      ],
      limit: l,
      offset,
    });

    return { rows, count, page: p, limit: l };
  }
}

export default FaqRepository;
