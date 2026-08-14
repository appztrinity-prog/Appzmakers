import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class CountryManagerRepository extends BaseRepository {
  constructor() {
    const { CountryManager } = getModels();
    super(CountryManager);
  }

  getCountryInclude() {
    const { Country } = getModels();
    return {
      model: Country,
      as: 'country',
      attributes: [
        'id',
        'countryName',
        'countryCode',
        'timezone',
        'currency',
        'language',
        'isActive',
      ],
    };
  }

  async findByIdWithCountry(id) {
    return this.findById(id, {
      include: [this.getCountryInclude()],
    });
  }

  async findActiveByCountry(countryId) {
    return this.findAll({
      where: {
        countryId,
        isActive: true,
      },
      order: [
        ['is_primary', 'DESC'],
        ['manager_name', 'ASC'],
      ],
    });
  }

  /**
   * Resolve manager for a country: primary active → any active.
   */
  async resolveForCountry(countryId, transaction = null) {
    const primary = await this.findOne({
      where: {
        countryId,
        isActive: true,
        isPrimary: true,
      },
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });
    if (primary) return primary;

    return this.findOne({
      where: {
        countryId,
        isActive: true,
      },
      order: [['id', 'ASC']],
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });
  }

  async clearPrimaryForCountry(countryId, excludeId = null, transaction = null) {
    const where = { countryId, isPrimary: true };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    return this.model.update(
      { isPrimary: false },
      { where, transaction }
    );
  }

  async search({
    search,
    countryId,
    isActive,
    isPrimary,
    page = 1,
    limit = 50,
    sort = 'manager_name',
    order = 'ASC',
  } = {}) {
    const where = {};
    if (countryId) where.countryId = parseInt(countryId, 10);
    if (isActive !== undefined && isActive !== null && isActive !== '') {
      where.isActive =
        isActive === true ||
        isActive === 'true' ||
        isActive === '1' ||
        isActive === 1;
    }
    if (isPrimary !== undefined && isPrimary !== null && isPrimary !== '') {
      where.isPrimary =
        isPrimary === true ||
        isPrimary === 'true' ||
        isPrimary === '1' ||
        isPrimary === 1;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { managerName: { [Op.like]: term } },
        { email: { [Op.like]: term } },
        { phone: { [Op.like]: term } },
        { designation: { [Op.like]: term } },
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const sortDir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const sortMap = {
      manager_name: 'manager_name',
      managername: 'manager_name',
      created_at: 'created_at',
      createdat: 'created_at',
    };
    const sortField =
      sortMap[String(sort).toLowerCase().replace(/-/g, '_')] || 'manager_name';

    const { rows, count } = await this.findAndCountAll({
      where,
      include: [this.getCountryInclude()],
      order: [[sortField, sortDir]],
      limit: parsedLimit,
      offset: (parsedPage - 1) * parsedLimit,
      distinct: true,
      subQuery: false,
    });

    return { rows, count, page: parsedPage, limit: parsedLimit };
  }
}

export default CountryManagerRepository;
