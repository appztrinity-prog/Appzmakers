import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class BlogCategoryRepository extends BaseRepository {
  constructor() {
    const { BlogCategory } = getModels();
    super(BlogCategory);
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
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const count = await this.count({ where, paranoid: false });
    return count > 0;
  }

  async search({
    search,
    status,
    page = 1,
    limit = 50,
    sort = 'display_order',
    order = 'ASC',
  } = {}) {
    const where = {};

    if (status) {
      where.status = status;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { name: { [Op.like]: term } },
        { description: { [Op.like]: term } },
        { slug: { [Op.like]: term } },
      ];
    }

    const sortMap = {
      display_order: 'display_order',
      displayorder: 'display_order',
      name: 'name',
      status: 'status',
      created_at: 'created_at',
      createdat: 'created_at',
    };
    const key = String(sort || 'display_order')
      .replace(/([a-z])([A-Z])/g, '$1_$2')
      .toLowerCase()
      .replace(/-/g, '_');
    const sortField =
      sortMap[key] || sortMap[key.replace(/_/g, '')] || 'display_order';
    const sortDir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (parsedPage - 1) * parsedLimit;

    const { rows, count } = await this.findAndCountAll({
      where,
      order: [
        [sortField, sortDir],
        ['id', 'ASC'],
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
}

export default BlogCategoryRepository;
