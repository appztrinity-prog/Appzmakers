import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class ServiceRepository extends BaseRepository {
  constructor() {
    const { Service } = getModels();
    super(Service);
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
    const count = await this.count({ where });
    return count > 0;
  }

  /**
   * Search / filter / paginate services.
   */
  async search({
    search,
    status,
    isFeatured,
    page = 1,
    limit = 10,
    sort = 'display_order',
    order = 'ASC',
    includeDeleted = false,
  } = {}) {
    const where = {};

    if (status) {
      where.status = status;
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
      where[Op.or] = [
        { title: { [Op.like]: term } },
        { shortDescription: { [Op.like]: term } },
        { description: { [Op.like]: term } },
        { seoKeywords: { [Op.like]: term } },
        { seoTitle: { [Op.like]: term } },
      ];
    }

    const allowedSort = new Set([
      'display_order',
      'displayOrder',
      'title',
      'status',
      'created_at',
      'createdAt',
      'updated_at',
      'updatedAt',
      'starting_price',
      'startingPrice',
      'is_featured',
      'isFeatured',
    ]);

    const sortField = allowedSort.has(sort) ? sort : 'display_order';
    const sortDir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    const options = {
      where,
      order: [[sortField, sortDir], ['id', 'ASC']],
      limit: parsedLimit,
      offset,
    };

    if (includeDeleted) {
      options.paranoid = false;
    }

    const { rows, count } = await this.findAndCountAll(options);

    return {
      rows,
      count,
      page: parsedPage,
      limit: parsedLimit,
    };
  }

  /**
   * Bulk update displayOrder values inside a transaction.
   */
  async reorder(items = [], transaction = null) {
    const updates = items.map((item) =>
      this.model.update(
        { displayOrder: item.displayOrder },
        {
          where: { id: item.id },
          transaction,
        }
      )
    );
    return Promise.all(updates);
  }
}

export default ServiceRepository;
