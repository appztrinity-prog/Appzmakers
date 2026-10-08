import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { AWARD_STATUS, AWARD_TYPE } from '../constants/index.js';
import { getPagination } from '../utils/pagination.js';

class AwardRepository extends BaseRepository {
  constructor() {
    const { Award } = getModels();
    super(Award);
  }

  async search({
    search,
    status,
    type,
    publicOnly = false,
    page = 1,
    limit = 20,
    sort = 'display_order',
    order = 'ASC',
  } = {}) {
    const where = {};

    if (publicOnly) {
      where.status = AWARD_STATUS.ACTIVE;
    } else if (status) {
      where.status = status;
    }

    if (type && Object.values(AWARD_TYPE).includes(type)) {
      where.type = type;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { title: { [Op.like]: term } },
        { organization: { [Op.like]: term } },
        { year: { [Op.like]: term } },
        { description: { [Op.like]: term } },
      ];
    }

    const { page: p, limit: l, offset } = getPagination(page, limit);
    const dir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const sortKey = String(sort || 'display_order').toLowerCase().replace(/-/g, '_');
    const sortMap = {
      display_order: 'display_order',
      displayorder: 'display_order',
      title: 'title',
      organization: 'organization',
      year: 'year',
      status: 'status',
      created_at: 'created_at',
      createdat: 'created_at',
    };
    const sortField = sortMap[sortKey] || 'display_order';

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

export default AwardRepository;
