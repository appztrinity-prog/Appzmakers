import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { STARTUP_STATUS } from '../constants/index.js';
import { getPagination } from '../utils/pagination.js';

class StartupRepository extends BaseRepository {
  constructor() {
    const { Startup } = getModels();
    super(Startup);
  }

  async findBySlug(slug, options = {}) {
    const { where: extraWhere, ...rest } = options;
    return this.findOne({
      ...rest,
      where: { slug, ...extraWhere },
    });
  }

  async slugExists(slug, excludeId = null) {
    const where = { slug };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    const count = await this.count({ where, paranoid: false });
    return count > 0;
  }

  async search({
    search,
    status,
    stage,
    category,
    featured,
    publicOnly = false,
    page = 1,
    limit = 20,
    sort = 'display_order',
    order = 'ASC',
  } = {}) {
    const where = {};

    if (publicOnly) {
      where.status = STARTUP_STATUS.ACTIVE;
    } else if (status) {
      where.status = status;
    }

    if (stage) where.stage = stage;
    if (category) where.category = category;
    if (featured === true || featured === 'true' || featured === 1 || featured === '1') {
      where.isFeatured = true;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { title: { [Op.like]: term } },
        { tagline: { [Op.like]: term } },
        { description: { [Op.like]: term } },
        { category: { [Op.like]: term } },
        { technology: { [Op.like]: term } },
        { slug: { [Op.like]: term } },
      ];
    }

    const { page: p, limit: l, offset } = getPagination(page, limit);
    const dir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const sortKey = String(sort || 'display_order').toLowerCase().replace(/-/g, '_');
    const sortMap = {
      display_order: 'display_order',
      displayorder: 'display_order',
      title: 'title',
      stage: 'stage',
      category: 'category',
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

export default StartupRepository;
