import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class ProductRequestRepository extends BaseRepository {
  constructor() {
    const { ProductRequest } = getModels();
    super(ProductRequest);
  }

  getDefaultIncludes() {
    const { Product } = getModels();
    return [
      {
        model: Product,
        as: 'product',
        attributes: ['id', 'title', 'slug', ['title', 'name']],
        required: false,
      },
    ];
  }

  async findByIdWithRelations(id) {
    return this.findById(id, {
      include: this.getDefaultIncludes(),
    });
  }

  async getNextSequenceForYear(year, prefix, transaction = null) {
    const { ProductRequest } = getModels();
    const likePrefix = `${prefix}${year}-`;

    const latest = await ProductRequest.findOne({
      where: {
        requestNumber: { [Op.like]: `${likePrefix}%` },
      },
      order: [['request_number', 'DESC']],
      paranoid: false,
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });

    if (!latest?.requestNumber) return 1;
    const seq = parseInt(latest.requestNumber.split('-')[2], 10);
    return Number.isNaN(seq) ? 1 : seq + 1;
  }

  async search({
    search,
    status,
    requestType,
    productId,
    page = 1,
    limit = 10,
    sort = 'newest',
  } = {}) {
    const where = {};
    const andConditions = [];

    if (status) where.status = status;
    if (requestType) where.requestType = requestType;
    if (productId) where.productId = parseInt(productId, 10);

    if (search) {
      const term = `%${search.trim()}%`;
      andConditions.push({
        [Op.or]: [
          { fullName: { [Op.like]: term } },
          { email: { [Op.like]: term } },
          { phone: { [Op.like]: term } },
          { requestNumber: { [Op.like]: term } },
          { companyDetails: { [Op.like]: term } },
        ],
      });
    }

    if (andConditions.length) {
      where[Op.and] = andConditions;
    }

    const order =
      sort === 'oldest'
        ? [
            ['created_at', 'ASC'],
            ['id', 'ASC'],
          ]
        : [
            ['created_at', 'DESC'],
            ['id', 'DESC'],
          ];

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    const { rows, count } = await this.findAndCountAll({
      where,
      include: this.getDefaultIncludes(),
      order,
      limit: parsedLimit,
      offset,
      distinct: true,
      subQuery: false,
    });

    return {
      rows,
      count,
      page: parsedPage,
      limit: parsedLimit,
    };
  }
}

export default ProductRequestRepository;
