import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class CountryRepository extends BaseRepository {
  constructor() {
    const { Country } = getModels();
    super(Country);
  }

  async findByIdWithManagers(id, { activeManagersOnly = false } = {}) {
    const { CountryManager } = getModels();
    const managerWhere = activeManagersOnly ? { isActive: true } : undefined;
    return this.findById(id, {
      include: [
        {
          model: CountryManager,
          as: 'managers',
          where: managerWhere,
          required: false,
        },
      ],
    });
  }

  async findByName(countryName, transaction = null) {
    const name = String(countryName || '').trim();
    if (!name) return null;
    return this.findOne({
      where: {
        countryName: { [Op.like]: name },
      },
      transaction,
    });
  }

  /**
   * Resolve a country from a typed name: reuse existing match or create one.
   */
  async findOrCreateByName(countryName, transaction = null) {
    const name = String(countryName || '').trim();
    if (!name) return null;

    const existing = await this.findByName(name, transaction);
    if (existing) {
      if (!existing.isActive) {
        await existing.update({ isActive: true }, { transaction });
      }
      return existing;
    }

    const baseCode =
      name
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 8) || 'COUNTRY';
    let countryCode = baseCode.slice(0, 10);
    let attempt = 0;
    while (attempt < 50) {
      const clash = await this.findOne({
        where: { countryCode },
        transaction,
      });
      if (!clash) break;
      attempt += 1;
      countryCode = `${baseCode.slice(0, 7)}${attempt}`.slice(0, 10);
    }

    return this.create(
      {
        countryName: name,
        countryCode,
        timezone: 'UTC',
        currency: 'USD',
        language: 'en',
        isActive: true,
      },
      { transaction }
    );
  }

  async search({
    search,
    isActive,
    page = 1,
    limit = 50,
    sort = 'country_name',
    order = 'ASC',
    publicOnly = false,
    withManagersOnly = false,
  } = {}) {
    const where = {};
    if (publicOnly) {
      where.isActive = true;
    } else if (isActive !== undefined && isActive !== null && isActive !== '') {
      where.isActive =
        isActive === true ||
        isActive === 'true' ||
        isActive === '1' ||
        isActive === 1;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { countryName: { [Op.like]: term } },
        { countryCode: { [Op.like]: term } },
        { isoCode: { [Op.like]: term } },
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const sortDir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const sortField =
      sort === 'created_at' || sort === 'createdAt'
        ? 'created_at'
        : 'country_name';

    const include = [];
    const onlyWithManagers =
      withManagersOnly === true ||
      withManagersOnly === 'true' ||
      withManagersOnly === '1' ||
      withManagersOnly === 1;

    if (onlyWithManagers) {
      const { CountryManager } = getModels();
      include.push({
        model: CountryManager,
        as: 'managers',
        where: { isActive: true },
        required: true,
        attributes: [],
      });
    }

    const { rows, count } = await this.findAndCountAll({
      where,
      include,
      distinct: onlyWithManagers,
      order: [[sortField, sortDir]],
      limit: parsedLimit,
      offset: (parsedPage - 1) * parsedLimit,
    });

    return { rows, count, page: parsedPage, limit: parsedLimit };
  }
}

export default CountryRepository;
