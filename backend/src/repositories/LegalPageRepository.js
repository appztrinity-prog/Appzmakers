import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { LEGAL_PAGE_STATUS } from '../constants/index.js';
import { getPagination } from '../utils/pagination.js';

class LegalPageRepository extends BaseRepository {
  constructor() {
    const { LegalPage } = getModels();
    super(LegalPage);
  }

  async slugExists(slug, excludeId = null) {
    const where = { slug };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const count = await this.count({ where, paranoid: false });
    return count > 0;
  }

  async findBySlug(slug) {
    return this.findOne({ where: { slug } });
  }

  async search({
    search,
    status,
    publicOnly = false,
    page = 1,
    limit = 20,
    sort = 'display_order',
    order = 'ASC',
  } = {}) {
    const where = {};

    if (publicOnly) {
      where.status = LEGAL_PAGE_STATUS.PUBLISHED;
    } else if (status) {
      where.status = status;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { title: { [Op.like]: term } },
        { slug: { [Op.like]: term } },
        { content: { [Op.like]: term } },
      ];
    }

    const { page: p, limit: l, offset } = getPagination(page, limit);
    const dir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const sortKey = String(sort || 'display_order').toLowerCase().replace(/-/g, '_');
    const sortMap = {
      display_order: 'display_order',
      displayorder: 'display_order',
      title: 'title',
      slug: 'slug',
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

export default LegalPageRepository;
