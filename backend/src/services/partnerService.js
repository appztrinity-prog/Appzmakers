import PartnerRepository from '../repositories/PartnerRepository.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, PARTNER_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const partnerRepo = new PartnerRepository();

const formatPartner = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const cleanText = (value) => {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text || null;
};

class PartnerService {
  async createPartner(payload, admin, meta = {}) {
    const title = String(payload.title || '').trim();
    const status = payload.status || PARTNER_STATUS.ACTIVE;
    if (!title) throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    if (!Object.values(PARTNER_STATUS).includes(status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }

    const created = await partnerRepo.create({
      title,
      logo: cleanText(payload.logo),
      coverImage: cleanText(payload.coverImage ?? payload.cover_image),
      shortDescription: cleanText(payload.shortDescription ?? payload.short_description),
      description: cleanText(payload.description),
      displayOrder: parseInt(payload.displayOrder ?? payload.display_order, 10) || 0,
      status,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'partner.created',
      entityType: 'Partner',
      entityId: created.id,
      details: { title, status },
      ipAddress: meta.ip,
    });
    logger.info(`Created Partner #${created.id}: ${title}`);
    return formatPartner(created);
  }

  async updatePartner(id, payload, admin, meta = {}) {
    const record = await partnerRepo.findById(id);
    if (!record) throw new AppError('Partner not found', HTTP_STATUS.NOT_FOUND);

    const updates = { updatedBy: admin?.id ?? null };
    if (payload.title !== undefined) {
      updates.title = String(payload.title).trim();
      if (!updates.title) throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (payload.logo !== undefined) {
      updates.logo = cleanText(payload.logo);
    }
    if (payload.coverImage !== undefined || payload.cover_image !== undefined) {
      updates.coverImage = cleanText(payload.coverImage ?? payload.cover_image);
    }
    if (payload.shortDescription !== undefined || payload.short_description !== undefined) {
      updates.shortDescription = cleanText(payload.shortDescription ?? payload.short_description);
    }
    if (payload.description !== undefined) {
      updates.description = cleanText(payload.description);
    }
    if (payload.displayOrder !== undefined || payload.display_order !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder ?? payload.display_order, 10) || 0;
    }
    if (payload.status !== undefined) {
      if (!Object.values(PARTNER_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    await record.update(updates);
    await record.reload();
    await logActivity({
      adminId: admin?.id,
      action: 'partner.updated',
      entityType: 'Partner',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });
    return formatPartner(record);
  }

  async deletePartner(id, admin, meta = {}) {
    const record = await partnerRepo.findById(id);
    if (!record) throw new AppError('Partner not found', HTTP_STATUS.NOT_FOUND);
    const snapshot = formatPartner(record);
    await record.destroy();
    await logActivity({
      adminId: admin?.id,
      action: 'partner.deleted',
      entityType: 'Partner',
      entityId: id,
      details: { title: snapshot.title },
      ipAddress: meta.ip,
    });
    return snapshot;
  }

  async getPartnerById(id) {
    const record = await partnerRepo.findById(id);
    if (!record) throw new AppError('Partner not found', HTTP_STATUS.NOT_FOUND);
    return formatPartner(record);
  }

  async getPublicPartnerById(id) {
    const record = await partnerRepo.findById(id);
    if (!record || record.status !== PARTNER_STATUS.ACTIVE) {
      throw new AppError('Partner not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatPartner(record);
  }

  async getPartners(query = {}) {
    const result = await partnerRepo.search(query);
    return {
      partners: result.rows.map(formatPartner),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicPartners(query = {}) {
    return this.getPartners({
      ...query,
      publicOnly: true,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
      limit: query.limit || 50,
    });
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(PARTNER_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(PARTNER_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }
    const record = await partnerRepo.findById(id);
    if (!record) throw new AppError('Partner not found', HTTP_STATUS.NOT_FOUND);
    await record.update({ status, updatedBy: admin?.id ?? null });
    await record.reload();
    await logActivity({
      adminId: admin?.id,
      action: 'partner.status_changed',
      entityType: 'Partner',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });
    return formatPartner(record);
  }
}

export default new PartnerService();
