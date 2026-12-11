import sequelize from '../config/database.js';
import CountryManagerRepository from '../repositories/CountryManagerRepository.js';
import CountryRepository from '../repositories/CountryRepository.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const managerRepo = new CountryManagerRepository();
const countryRepo = new CountryRepository();

const formatManager = (record) => {
  if (!record) return null;
  const data = typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  if (data.availableSchedule && typeof data.availableSchedule === 'string') {
    try {
      data.availableSchedule = JSON.parse(data.availableSchedule);
    } catch {
      // keep raw if not valid JSON
    }
  }
  return data;
};

const parseBool = (value, defaultValue = false) => {
  if (value === undefined || value === null || value === '') return defaultValue;
  return (
    value === true || value === 'true' || value === 1 || value === '1'
  );
};

const resolveCountryId = async (payload, transaction = null) => {
  const typedName = String(
    payload.countryName || payload.country || ''
  ).trim();

  if (typedName) {
    const country = await countryRepo.findOrCreateByName(typedName, transaction);
    return country?.id || null;
  }

  if (payload.countryId !== undefined && payload.countryId !== null && payload.countryId !== '') {
    const countryId = parseInt(payload.countryId, 10);
    if (!countryId) {
      throw new AppError('Invalid country', HTTP_STATUS.BAD_REQUEST);
    }
    const country = await countryRepo.findById(countryId, { transaction });
    if (!country) {
      throw new AppError('Country not found', HTTP_STATUS.NOT_FOUND);
    }
    return countryId;
  }

  return null;
};

class CountryManagerService {
  async createManager(payload, admin, meta = {}) {
    const managerName = String(payload.managerName || '').trim();
    const email = String(payload.email || '')
      .trim()
      .toLowerCase();

    if (!managerName) {
      throw new AppError('Consultant name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!email) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }

    const transaction = await sequelize.transaction();
    let createdId;
    let countryId;

    try {
      countryId = await resolveCountryId(payload, transaction);
      if (!countryId) {
        throw new AppError('Country is required', HTTP_STATUS.BAD_REQUEST);
      }

      const isActive = parseBool(payload.isActive, true);

      const created = await managerRepo.create(
        {
          countryId,
          managerName,
          designation: payload.designation
            ? String(payload.designation).trim()
            : null,
          email,
          phone: payload.phone ? String(payload.phone).trim() : null,
          whatsappNumber: payload.whatsappNumber
            ? String(payload.whatsappNumber).trim()
            : null,
          googleCalendarEmail: payload.googleCalendarEmail
            ? String(payload.googleCalendarEmail).trim().toLowerCase()
            : null,
          profileImage: payload.profileImage
            ? String(payload.profileImage).trim()
            : null,
          availableSchedule: payload.availableSchedule
            ? (typeof payload.availableSchedule === 'object'
                ? JSON.stringify(payload.availableSchedule)
                : String(payload.availableSchedule))
            : null,
          isPrimary: false,
          isActive,
        },
        { transaction }
      );

      createdId = created.id;
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const record = await managerRepo.findByIdWithCountry(createdId);

    await logActivity({
      adminId: admin?.id,
      action: 'country_manager.created',
      entityType: 'CountryManager',
      entityId: createdId,
      details: { managerName, email, countryId },
      ipAddress: meta.ip,
    });

    logger.info(`Created CountryManager #${createdId}: ${managerName}`);
    return formatManager(record);
  }

  async updateManager(id, payload, admin, meta = {}) {
    const manager = await managerRepo.findById(id);
    if (!manager) {
      throw new AppError('Consultant not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    const transaction = await sequelize.transaction();

    try {
      if (
        payload.countryName !== undefined ||
        payload.country !== undefined ||
        payload.countryId !== undefined
      ) {
        const countryId = await resolveCountryId(payload, transaction);
        if (!countryId) {
          throw new AppError('Country is required', HTTP_STATUS.BAD_REQUEST);
        }
        updates.countryId = countryId;
      }

      if (payload.managerName !== undefined) {
        updates.managerName = String(payload.managerName).trim();
        if (!updates.managerName) {
          throw new AppError(
            'Consultant name is required',
            HTTP_STATUS.BAD_REQUEST
          );
        }
      }
      if (payload.email !== undefined) {
        updates.email = String(payload.email).trim().toLowerCase();
        if (!updates.email) {
          throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
        }
      }
      if (payload.designation !== undefined) {
        updates.designation = payload.designation
          ? String(payload.designation).trim()
          : null;
      }
      if (payload.phone !== undefined) {
        updates.phone = payload.phone ? String(payload.phone).trim() : null;
      }
      if (payload.whatsappNumber !== undefined) {
        updates.whatsappNumber = payload.whatsappNumber
          ? String(payload.whatsappNumber).trim()
          : null;
      }
      if (payload.googleCalendarEmail !== undefined) {
        updates.googleCalendarEmail = payload.googleCalendarEmail
          ? String(payload.googleCalendarEmail).trim().toLowerCase()
          : null;
      }
      if (payload.profileImage !== undefined) {
        updates.profileImage = payload.profileImage
          ? String(payload.profileImage).trim()
          : null;
      }
      if (payload.availableSchedule !== undefined) {
        updates.availableSchedule = payload.availableSchedule
          ? (typeof payload.availableSchedule === 'object'
              ? JSON.stringify(payload.availableSchedule)
              : String(payload.availableSchedule))
          : null;
      }
      if (payload.isActive !== undefined) {
        updates.isActive = parseBool(payload.isActive, true);
      }

      // Keep consultants flat — no primary/secondary distinction in admin.
      updates.isPrimary = false;

      await manager.update(updates, { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    await logActivity({
      adminId: admin?.id,
      action: 'country_manager.updated',
      entityType: 'CountryManager',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatManager(await managerRepo.findByIdWithCountry(id));
  }

  async deleteManager(id, admin, meta = {}) {
    const manager = await managerRepo.findById(id);
    if (!manager) {
      throw new AppError('Consultant not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatManager(manager);
    await manager.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'country_manager.deleted',
      entityType: 'CountryManager',
      entityId: id,
      details: {
        managerName: snapshot.managerName,
        countryId: snapshot.countryId,
      },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async changeStatus(id, isActive, admin, meta = {}) {
    const manager = await managerRepo.findById(id);
    if (!manager) {
      throw new AppError('Consultant not found', HTTP_STATUS.NOT_FOUND);
    }

    const active = parseBool(isActive, true);
    await manager.update({ isActive: active });

    await logActivity({
      adminId: admin?.id,
      action: 'country_manager.status_changed',
      entityType: 'CountryManager',
      entityId: id,
      details: { isActive: active },
      ipAddress: meta.ip,
    });

    return formatManager(await managerRepo.findByIdWithCountry(id));
  }

  async getManagerById(id) {
    const manager = await managerRepo.findByIdWithCountry(id);
    if (!manager) {
      throw new AppError('Consultant not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatManager(manager);
  }

  async getManagers(query = {}) {
    const result = await managerRepo.search(query);
    return {
      managers: result.rows.map(formatManager),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }
}

export default new CountryManagerService();
