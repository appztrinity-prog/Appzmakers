import sequelize from '../config/database.js';
import CountryRepository from '../repositories/CountryRepository.js';
import CountryManagerRepository from '../repositories/CountryManagerRepository.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const countryRepo = new CountryRepository();
const managerRepo = new CountryManagerRepository();

const formatCountry = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

class CountryService {
  async createCountry(payload, admin, meta = {}) {
    const countryName = String(payload.countryName || '').trim();
    const countryCode = String(payload.countryCode || '')
      .trim()
      .toUpperCase();

    if (!countryName) {
      throw new AppError('Country name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!countryCode) {
      throw new AppError('Country code is required', HTTP_STATUS.BAD_REQUEST);
    }

    const existing = await countryRepo.findOne({ where: { countryCode } });
    if (existing) {
      throw new AppError(
        'Country code already exists',
        HTTP_STATUS.CONFLICT
      );
    }

    const country = await countryRepo.create({
      countryName,
      countryCode,
      isoCode: payload.isoCode
        ? String(payload.isoCode).trim().toUpperCase()
        : null,
      timezone: String(payload.timezone || 'UTC').trim() || 'UTC',
      currency: String(payload.currency || 'USD').trim().toUpperCase() || 'USD',
      language: String(payload.language || 'en').trim() || 'en',
      isActive: payload.isActive !== false && payload.isActive !== 'false',
    });

    await logActivity({
      adminId: admin?.id,
      action: 'country.created',
      entityType: 'Country',
      entityId: country.id,
      details: { countryName, countryCode },
      ipAddress: meta.ip,
    });

    logger.info(`Created Country #${country.id}: ${countryName}`);
    return formatCountry(country);
  }

  async updateCountry(id, payload, admin, meta = {}) {
    const country = await countryRepo.findById(id);
    if (!country) {
      throw new AppError('Country not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};

    if (payload.countryName !== undefined) {
      updates.countryName = String(payload.countryName).trim();
      if (!updates.countryName) {
        throw new AppError(
          'Country name is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    if (payload.countryCode !== undefined) {
      updates.countryCode = String(payload.countryCode).trim().toUpperCase();
      if (!updates.countryCode) {
        throw new AppError(
          'Country code is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
      const dup = await countryRepo.findOne({
        where: { countryCode: updates.countryCode },
      });
      if (dup && dup.id !== parseInt(id, 10)) {
        throw new AppError(
          'Country code already exists',
          HTTP_STATUS.CONFLICT
        );
      }
    }

    if (payload.isoCode !== undefined) {
      updates.isoCode = payload.isoCode
        ? String(payload.isoCode).trim().toUpperCase()
        : null;
    }
    if (payload.timezone !== undefined) {
      updates.timezone = String(payload.timezone || 'UTC').trim() || 'UTC';
    }
    if (payload.currency !== undefined) {
      updates.currency =
        String(payload.currency || 'USD').trim().toUpperCase() || 'USD';
    }
    if (payload.language !== undefined) {
      updates.language = String(payload.language || 'en').trim() || 'en';
    }
    if (payload.isActive !== undefined) {
      updates.isActive =
        payload.isActive === true ||
        payload.isActive === 'true' ||
        payload.isActive === 1 ||
        payload.isActive === '1';
    }

    await country.update(updates);

    await logActivity({
      adminId: admin?.id,
      action: 'country.updated',
      entityType: 'Country',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatCountry(await countryRepo.findByIdWithManagers(id));
  }

  async deleteCountry(id, admin, meta = {}) {
    const country = await countryRepo.findById(id);
    if (!country) {
      throw new AppError('Country not found', HTTP_STATUS.NOT_FOUND);
    }

    const managerCount = await managerRepo.count({
      where: { countryId: id },
    });
    if (managerCount > 0) {
      throw new AppError(
        'Cannot delete country with assigned managers. Deactivate or reassign managers first.',
        HTTP_STATUS.CONFLICT
      );
    }

    const snapshot = formatCountry(country);
    await country.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'country.deleted',
      entityType: 'Country',
      entityId: id,
      details: {
        countryName: snapshot.countryName,
        countryCode: snapshot.countryCode,
      },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async getCountryById(id) {
    const country = await countryRepo.findByIdWithManagers(id);
    if (!country) {
      throw new AppError('Country not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatCountry(country);
  }

  async getCountries(query = {}) {
    const result = await countryRepo.search(query);
    return {
      countries: result.rows.map(formatCountry),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicCountries(query = {}) {
    const withManagersOnly =
      query.withManagers === undefined
        ? true
        : query.withManagers === true ||
          query.withManagers === 'true' ||
          query.withManagers === '1' ||
          query.withManagers === 1;

    const result = await countryRepo.search({
      ...query,
      publicOnly: true,
      withManagersOnly,
    });
    return {
      countries: result.rows.map(formatCountry),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicManagers(countryId) {
    const country = await countryRepo.findById(countryId);
    if (!country || !country.isActive) {
      throw new AppError('Country not found', HTTP_STATUS.NOT_FOUND);
    }

    const managers = await managerRepo.findActiveByCountry(countryId);
    return managers.map((m) => {
      const data = formatCountry(m);
      return {
        id: data.id,
        managerName: data.managerName,
        designation: data.designation,
        profileImage: data.profileImage,
        isPrimary: data.isPrimary,
      };
    });
  }
}

export default new CountryService();
