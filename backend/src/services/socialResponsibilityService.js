import SocialResponsibilityRepository from '../repositories/SocialResponsibilityRepository.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, ASR_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const asrRepo = new SocialResponsibilityRepository();

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 180) || 'asr-initiative';

const cleanText = (value) => {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text || null;
};

const normalizeImages = (value) => {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) {
    return value.map((v) => String(v || '').trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((v) => String(v || '').trim()).filter(Boolean);
        }
      } catch {
        // fall through to comma split
      }
    }
    return trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

const formatAsr = (record) => {
  if (!record) return null;
  const json = typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  return {
    ...json,
    images: normalizeImages(json.images),
  };
};

class SocialResponsibilityService {
  async generateUniqueSlug(title, excludeId = null) {
    const base = slugify(title);
    let candidate = base;
    let suffix = 1;
    while (true) {
      const existing = await asrRepo.findBySlug(candidate, { paranoid: false });
      if (!existing || (excludeId && Number(existing.id) === Number(excludeId))) {
        return candidate;
      }
      suffix += 1;
      candidate = `${base}-${suffix}`;
    }
  }

  async createItem(payload, admin, meta = {}) {
    const title = String(payload.title || '').trim();
    const status = payload.status || ASR_STATUS.ACTIVE;
    if (!title) throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    if (!Object.values(ASR_STATUS).includes(status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }

    const slug = await this.generateUniqueSlug(payload.slug || title);

    const created = await asrRepo.create({
      title,
      slug,
      shortDescription: cleanText(payload.shortDescription ?? payload.short_description),
      description: cleanText(payload.description),
      icon: cleanText(payload.icon),
      bannerImage: cleanText(payload.bannerImage ?? payload.banner_image),
      images: normalizeImages(payload.images),
      videoUrl: cleanText(
        payload.videoUrl ?? payload.video_url ?? payload.youtubeUrl ?? payload.youtube_url
      ),
      displayOrder: parseInt(payload.displayOrder ?? payload.display_order, 10) || 0,
      status,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'asr.created',
      entityType: 'SocialResponsibility',
      entityId: created.id,
      details: { title, status },
      ipAddress: meta.ip,
    });
    logger.info(`Created ASR Initiative #${created.id}: ${title}`);
    return formatAsr(created);
  }

  async updateItem(id, payload, admin, meta = {}) {
    const record = await asrRepo.findById(id);
    if (!record) throw new AppError('ASR item not found', HTTP_STATUS.NOT_FOUND);

    const updates = { updatedBy: admin?.id ?? null };
    if (payload.title !== undefined) {
      updates.title = String(payload.title).trim();
      if (!updates.title) throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (payload.slug !== undefined && String(payload.slug).trim()) {
      updates.slug = await this.generateUniqueSlug(payload.slug, id);
    } else if (!record.slug && (updates.title || record.title)) {
      updates.slug = await this.generateUniqueSlug(updates.title || record.title, id);
    }
    if (payload.shortDescription !== undefined || payload.short_description !== undefined) {
      updates.shortDescription = cleanText(payload.shortDescription ?? payload.short_description);
    }
    if (payload.description !== undefined) {
      updates.description = cleanText(payload.description);
    }
    if (payload.icon !== undefined) {
      updates.icon = cleanText(payload.icon);
    }
    if (payload.bannerImage !== undefined || payload.banner_image !== undefined) {
      updates.bannerImage = cleanText(payload.bannerImage ?? payload.banner_image);
    }
    if (payload.images !== undefined) {
      updates.images = normalizeImages(payload.images);
    }
    if (
      payload.videoUrl !== undefined ||
      payload.video_url !== undefined ||
      payload.youtubeUrl !== undefined ||
      payload.youtube_url !== undefined
    ) {
      updates.videoUrl = cleanText(
        payload.videoUrl ?? payload.video_url ?? payload.youtubeUrl ?? payload.youtube_url
      );
    }
    if (payload.displayOrder !== undefined || payload.display_order !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder ?? payload.display_order, 10) || 0;
    }
    if (payload.status !== undefined) {
      if (!Object.values(ASR_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    await record.update(updates);
    await record.reload();
    await logActivity({
      adminId: admin?.id,
      action: 'asr.updated',
      entityType: 'SocialResponsibility',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });
    return formatAsr(record);
  }

  async deleteItem(id, admin, meta = {}) {
    const record = await asrRepo.findById(id);
    if (!record) throw new AppError('ASR item not found', HTTP_STATUS.NOT_FOUND);
    const snapshot = formatAsr(record);
    await record.destroy();
    await logActivity({
      adminId: admin?.id,
      action: 'asr.deleted',
      entityType: 'SocialResponsibility',
      entityId: id,
      details: { title: snapshot.title },
      ipAddress: meta.ip,
    });
    return snapshot;
  }

  async getById(id) {
    const record = await asrRepo.findById(id);
    if (!record) throw new AppError('ASR item not found', HTTP_STATUS.NOT_FOUND);
    return formatAsr(record);
  }

  async getPublicByIdOrSlug(idOrSlug) {
    const record = await asrRepo.findByIdOrSlug(idOrSlug);
    if (!record || record.status !== ASR_STATUS.ACTIVE) {
      throw new AppError('ASR item not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatAsr(record);
  }

  async getAll(query = {}) {
    const result = await asrRepo.search(query);
    return {
      items: result.rows.map(formatAsr),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicAll(query = {}) {
    return this.getAll({
      ...query,
      publicOnly: true,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
      limit: query.limit || 50,
    });
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(ASR_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(ASR_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }
    const record = await asrRepo.findById(id);
    if (!record) throw new AppError('ASR item not found', HTTP_STATUS.NOT_FOUND);
    await record.update({ status, updatedBy: admin?.id ?? null });
    await record.reload();
    await logActivity({
      adminId: admin?.id,
      action: 'asr.status_changed',
      entityType: 'SocialResponsibility',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });
    return formatAsr(record);
  }
}

export default new SocialResponsibilityService();
