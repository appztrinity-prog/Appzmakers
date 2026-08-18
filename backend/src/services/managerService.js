import AdminRepository from '../repositories/AdminRepository.js';
import { logActivity } from './activityLogService.js';
import { hashPassword } from '../utils/password.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, ROLES } from '../constants/index.js';
import logger from '../utils/logger.js';

const adminRepo = new AdminRepository();

const formatManager = (record) => {
  if (!record) return null;
  const data = typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  delete data.password;
  delete data.passwordResetToken;
  delete data.passwordResetExpires;
  return data;
};

class ManagerService {
  async createManager(payload, actor, meta = {}) {
    const fullName = String(payload.fullName || payload.full_name || '').trim();
    const email = String(payload.email || '').trim().toLowerCase();
    const password = String(payload.password || '').trim();
    const isActive =
      payload.isActive === undefined
        ? payload.is_active !== false && payload.status !== 'inactive'
        : Boolean(payload.isActive);

    if (!fullName) {
      throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!email) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!password) {
      throw new AppError('Password is required', HTTP_STATUS.BAD_REQUEST);
    }

    const existing = await adminRepo.findByEmail(email);
    if (existing) {
      throw new AppError('Email address is already registered', HTTP_STATUS.CONFLICT);
    }

    const hashed = await hashPassword(password);
    const created = await adminRepo.create({
      fullName,
      email,
      password: hashed,
      role: ROLES.MANAGER,
      isActive,
    });

    await logActivity({
      adminId: actor?.id,
      action: 'manager.created',
      entityType: 'Admin',
      entityId: created.id,
      details: { email, fullName },
      ipAddress: meta.ip,
    });
    logger.info(`Created manager #${created.id}: ${email}`);

    return formatManager(created);
  }

  async updateManager(id, payload, actor, meta = {}) {
    const record = await adminRepo.findManagerById(id);
    if (!record) {
      throw new AppError('Manager not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    if (payload.fullName !== undefined || payload.full_name !== undefined) {
      updates.fullName = String(payload.fullName || payload.full_name).trim();
      if (!updates.fullName) {
        throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.email !== undefined) {
      const email = String(payload.email).trim().toLowerCase();
      if (!email) {
        throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
      }
      if (email !== record.email) {
        const existing = await adminRepo.findByEmail(email);
        if (existing && existing.id !== record.id) {
          throw new AppError('Email address is already registered', HTTP_STATUS.CONFLICT);
        }
      }
      updates.email = email;
    }
    if (payload.password !== undefined && String(payload.password).trim()) {
      updates.password = await hashPassword(String(payload.password).trim());
    }
    if (payload.isActive !== undefined || payload.is_active !== undefined || payload.status !== undefined) {
      if (payload.isActive !== undefined || payload.is_active !== undefined) {
        updates.isActive = Boolean(payload.isActive ?? payload.is_active);
      } else {
        updates.isActive = payload.status === 'active';
      }
    }

    await record.update(updates);
    await record.reload();

    await logActivity({
      adminId: actor?.id,
      action: 'manager.updated',
      entityType: 'Admin',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatManager(record);
  }

  async deleteManager(id, actor, meta = {}) {
    if (Number(actor?.id) === Number(id)) {
      throw new AppError('You cannot delete your own account', HTTP_STATUS.BAD_REQUEST);
    }

    const record = await adminRepo.findManagerById(id);
    if (!record) {
      throw new AppError('Manager not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatManager(record);
    await record.destroy();

    await logActivity({
      adminId: actor?.id,
      action: 'manager.deleted',
      entityType: 'Admin',
      entityId: id,
      details: { email: snapshot.email },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async getManagerById(id) {
    const record = await adminRepo.findManagerById(id);
    if (!record) {
      throw new AppError('Manager not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatManager(record);
  }

  async getManagers(query = {}) {
    const result = await adminRepo.searchManagers(query);
    return {
      managers: result.rows.map(formatManager),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async changeStatus(id, isActive, actor, meta = {}) {
    if (Number(actor?.id) === Number(id) && !isActive) {
      throw new AppError('You cannot deactivate your own account', HTTP_STATUS.BAD_REQUEST);
    }

    const record = await adminRepo.findManagerById(id);
    if (!record) {
      throw new AppError('Manager not found', HTTP_STATUS.NOT_FOUND);
    }

    await record.update({ isActive: Boolean(isActive) });
    await record.reload();

    await logActivity({
      adminId: actor?.id,
      action: 'manager.status_changed',
      entityType: 'Admin',
      entityId: id,
      details: { isActive: Boolean(isActive) },
      ipAddress: meta.ip,
    });

    return formatManager(record);
  }
}

export default new ManagerService();
