import AwardRepository from '../repositories/AwardRepository.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, AWARD_STATUS, AWARD_TYPE } from '../constants/index.js';
import logger from '../utils/logger.js';

const awardRepo = new AwardRepository();

const formatAward = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const cleanText = (value) => {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text || null;
};

class AwardService {
  async createAward(payload, admin, meta = {}) {
    const title = String(payload.title || '').trim();
    const status = payload.status || AWARD_STATUS.ACTIVE;
    const type = payload.type || AWARD_TYPE.AWARD;
    if (!title) throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    if (!Object.values(AWARD_STATUS).includes(status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }
    if (!Object.values(AWARD_TYPE).includes(type)) {
      throw new AppError('Invalid type', HTTP_STATUS.BAD_REQUEST);
    }

    const created = await awardRepo.create({
      title,
      type,
      organization: cleanText(payload.organization),
      year: cleanText(payload.year),
      image: cleanText(payload.image),
      description: cleanText(payload.description),
      displayOrder: payload.displayOrder ?? payload.display_order ?? 0,
      status,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'award.created',
      entityType: 'Award',
      entityId: created.id,
      details: { title, type, status },
      ipAddress: meta.ip,
    });
    logger.info(`Created Award #${created.id}: ${title} (${type})`);
    return formatAward(created);
  }

  async updateAward(id, payload, admin, meta = {}) {
    const record = await awardRepo.findById(id);
    if (!record) throw new AppError('Award not found', HTTP_STATUS.NOT_FOUND);

    const updates = { updatedBy: admin?.id ?? null };
    if (payload.title !== undefined) {
      updates.title = String(payload.title).trim();
      if (!updates.title) throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (payload.type !== undefined) {
      if (!Object.values(AWARD_TYPE).includes(payload.type)) {
        throw new AppError('Invalid type', HTTP_STATUS.BAD_REQUEST);
      }
      updates.type = payload.type;
    }
    if (payload.organization !== undefined) updates.organization = cleanText(payload.organization);
    if (payload.year !== undefined) updates.year = cleanText(payload.year);
    if (payload.image !== undefined) updates.image = cleanText(payload.image);
    if (payload.description !== undefined) updates.description = cleanText(payload.description);
    if (payload.displayOrder !== undefined || payload.display_order !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder ?? payload.display_order, 10) || 0;
    }
    if (payload.status !== undefined) {
      if (!Object.values(AWARD_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    await record.update(updates);
    await record.reload();
    await logActivity({
      adminId: admin?.id,
      action: 'award.updated',
      entityType: 'Award',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });
    return formatAward(record);
  }

  async deleteAward(id, admin, meta = {}) {
    const record = await awardRepo.findById(id);
    if (!record) throw new AppError('Award not found', HTTP_STATUS.NOT_FOUND);
    const snapshot = formatAward(record);
    await record.destroy();
    await logActivity({
      adminId: admin?.id,
      action: 'award.deleted',
      entityType: 'Award',
      entityId: id,
      details: { title: snapshot.title },
      ipAddress: meta.ip,
    });
    return snapshot;
  }

  async getAwardById(id) {
    const record = await awardRepo.findById(id);
    if (!record) throw new AppError('Award not found', HTTP_STATUS.NOT_FOUND);
    return formatAward(record);
  }

  async getPublicAwardById(id) {
    const record = await awardRepo.findById(id);
    if (!record || record.status !== AWARD_STATUS.ACTIVE) {
      throw new AppError('Award not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatAward(record);
  }

  async getAwards(query = {}) {
    const result = await awardRepo.search(query);
    return {
      awards: result.rows.map(formatAward),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicAwards(query = {}) {
    return this.getAwards({
      ...query,
      publicOnly: true,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
      limit: query.limit || 50,
    });
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(AWARD_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(AWARD_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }
    const record = await awardRepo.findById(id);
    if (!record) throw new AppError('Award not found', HTTP_STATUS.NOT_FOUND);
    await record.update({ status, updatedBy: admin?.id ?? null });
    await record.reload();
    await logActivity({
      adminId: admin?.id,
      action: 'award.status_changed',
      entityType: 'Award',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });
    return formatAward(record);
  }
}

export default new AwardService();
