import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class CaseStudyRepository extends BaseRepository {
  constructor() {
    const { CaseStudy } = getModels();
    super(CaseStudy);
  }

  getDefaultIncludes() {
    const { Service, Product } = getModels();
    return [
      {
        model: Service,
        as: 'service',
        attributes: ['id', 'title', 'slug'],
        required: false,
      },
      {
        model: Product,
        as: 'product',
        attributes: ['id', 'title', 'slug'],
        required: false,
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

  async findByIdWithRelations(id, options = {}) {
    return this.findById(id, {
      ...options,
      include: options.include ?? this.getDefaultIncludes(),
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
   * Search / filter / paginate case studies.
   */
  async search({
    search,
    industry,
    technology,
    serviceId,
    productId,
    country,
    status,
    isFeatured,
    page = 1,
    limit = 10,
    sort = 'display_order',
    order = 'ASC',
    includeDeleted = false,
  } = {}) {
    const where = {};
    const andConditions = [];

    if (status) {
      where.status = status;
    }

    if (industry && String(industry).trim()) {
      where.industry = String(industry).trim();
    }

    if (country && String(country).trim()) {
      where.country = String(country).trim();
    }

    if (serviceId) {
      where.serviceId = parseInt(serviceId, 10);
    }

    if (productId) {
      where.productId = parseInt(productId, 10);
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
          { title: { [Op.like]: term } },
          { clientName: { [Op.like]: term } },
          { industry: { [Op.like]: term } },
          { country: { [Op.like]: term } },
          { shortDescription: { [Op.like]: term } },
          { seoKeywords: { [Op.like]: term } },
          { seoTitle: { [Op.like]: term } },
          { '$service.title$': { [Op.like]: term } },
          { '$product.title$': { [Op.like]: term } },
          Sequelize.where(
            Sequelize.cast(Sequelize.col('CaseStudy.technologies'), 'CHAR'),
            { [Op.like]: term }
          ),
        ],
      });
    }

    if (technology && String(technology).trim()) {
      const techTerm = `%${String(technology).trim()}%`;
      andConditions.push(
        Sequelize.where(
          Sequelize.cast(Sequelize.col('CaseStudy.technologies'), 'CHAR'),
          { [Op.like]: techTerm }
        )
      );
    }

    if (andConditions.length > 0) {
      where[Op.and] = andConditions;
    }

    // Sorting aliases (DB column names required with subQuery: false + joins)
    let sortField = 'display_order';
    let sortDir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const sortKey = String(sort || '').toLowerCase();

    const sortFieldMap = {
      newest: null,
      oldest: null,
      featured: null,
      display_order: 'display_order',
      displayorder: 'display_order',
      title: 'title',
      status: 'status',
      industry: 'industry',
      client_name: 'client_name',
      clientname: 'client_name',
      created_at: 'created_at',
      createdat: 'created_at',
      updated_at: 'updated_at',
      updatedat: 'updated_at',
      is_featured: 'is_featured',
      isfeatured: 'is_featured',
    };

    if (sortKey === 'newest') {
      sortField = 'created_at';
      sortDir = 'DESC';
    } else if (sortKey === 'oldest') {
      sortField = 'created_at';
      sortDir = 'ASC';
    } else if (sortKey === 'featured') {
      sortField = 'is_featured';
      sortDir = 'DESC';
    } else {
      const key = String(sort || 'display_order')
        .replace(/([a-z])([A-Z])/g, '$1_$2')
        .toLowerCase()
        .replace(/-/g, '_');
      const compact = key.replace(/_/g, '');
      sortField =
        sortFieldMap[key] || sortFieldMap[compact] || 'display_order';
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    const orderClause =
      sortKey === 'featured'
        ? [
            ['is_featured', 'DESC'],
            ['display_order', 'ASC'],
            ['id', 'ASC'],
          ]
        : [
            [sortField, sortDir],
            ['id', 'ASC'],
          ];

    const options = {
      where,
      include: this.getDefaultIncludes(),
      order: orderClause,
      limit: parsedLimit,
      offset,
      distinct: true,
      subQuery: false,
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

export default CaseStudyRepository;
