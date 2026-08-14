import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class ProductRepository extends BaseRepository {
  constructor() {
    const { Product } = getModels();
    super(Product);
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

  /**
   * Search / filter / paginate products.
   */
  async search({
    search,
    technology,
    category,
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

    if (category && String(category).trim()) {
      where.category = String(category).trim();
    }

    if (isFeatured !== undefined && isFeatured !== null && isFeatured !== '') {
      where.isFeatured =
        isFeatured === true ||
        isFeatured === 'true' ||
        isFeatured === '1' ||
        isFeatured === 1;
    }

    const andConditions = [];

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { title: { [Op.like]: term } },
          { shortDescription: { [Op.like]: term } },
          { description: { [Op.like]: term } },
          { category: { [Op.like]: term } },
          { seoKeywords: { [Op.like]: term } },
          { seoTitle: { [Op.like]: term } },
        ],
      });
    }

    if (technology && String(technology).trim()) {
      const techTerm = `%${String(technology).trim()}%`;
      andConditions.push(
        Sequelize.where(
          Sequelize.cast(Sequelize.col('technologies'), 'CHAR'),
          { [Op.like]: techTerm }
        )
      );
    }

    if (andConditions.length > 0) {
      where[Op.and] = andConditions;
    }

    const allowedSort = new Set([
      'display_order',
      'displayOrder',
      'title',
      'status',
      'category',
      'created_at',
      'createdAt',
      'updated_at',
      'updatedAt',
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
      order: [
        [sortField, sortDir],
        ['id', 'ASC'],
      ],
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

export default ProductRepository;
