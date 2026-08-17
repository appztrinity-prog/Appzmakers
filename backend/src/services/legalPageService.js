import LegalPageRepository from '../repositories/LegalPageRepository.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, LEGAL_PAGE_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const legalPageRepo = new LegalPageRepository();

const formatLegalPage = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

class LegalPageService {
  async createLegalPage(payload, admin, meta = {}) {
    const title = String(payload.title || '').trim();
    const content = String(payload.content || '').trim();
    const status = payload.status || LEGAL_PAGE_STATUS.DRAFT;

    if (!title) {
      throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!content) {
      throw new AppError('Content is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!Object.values(LEGAL_PAGE_STATUS).includes(status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }

    const baseSlug = slugify(payload.slug || title);
    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      legalPageRepo.slugExists(candidate)
    );

    const created = await legalPageRepo.create({
      title,
      slug,
      content,
      displayOrder: payload.displayOrder ?? payload.display_order ?? 0,
      status,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'legal_page.created',
      entityType: 'LegalPage',
      entityId: created.id,
      details: { title, slug, status },
      ipAddress: meta.ip,
    });
    logger.info(`Created LegalPage #${created.id}: ${title}`);
    return formatLegalPage(created);
  }

  async updateLegalPage(id, payload, admin, meta = {}) {
    const record = await legalPageRepo.findById(id);
    if (!record) {
      throw new AppError('Legal page not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = { updatedBy: admin?.id ?? null };

    if (payload.title !== undefined) {
      updates.title = String(payload.title).trim();
      if (!updates.title) {
        throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.content !== undefined) {
      updates.content = String(payload.content).trim();
      if (!updates.content) {
        throw new AppError('Content is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.displayOrder !== undefined || payload.display_order !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder ?? payload.display_order, 10) || 0;
    }
    if (payload.status !== undefined) {
      if (!Object.values(LEGAL_PAGE_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }
    if (payload.slug !== undefined || payload.title !== undefined) {
      const baseSlug = slugify(payload.slug || updates.title || record.title);
      if (baseSlug && baseSlug !== record.slug) {
        updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
          legalPageRepo.slugExists(candidate, record.id)
        );
      }
    }

    await record.update(updates);
    await record.reload();
    await logActivity({
      adminId: admin?.id,
      action: 'legal_page.updated',
      entityType: 'LegalPage',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });
    return formatLegalPage(record);
  }

  async deleteLegalPage(id, admin, meta = {}) {
    const record = await legalPageRepo.findById(id);
    if (!record) {
      throw new AppError('Legal page not found', HTTP_STATUS.NOT_FOUND);
    }
    const snapshot = formatLegalPage(record);
    await record.destroy();
    await logActivity({
      adminId: admin?.id,
      action: 'legal_page.deleted',
      entityType: 'LegalPage',
      entityId: id,
      details: { title: snapshot.title, slug: snapshot.slug },
      ipAddress: meta.ip,
    });
    return snapshot;
  }

  async getLegalPageById(id) {
    const record = await legalPageRepo.findById(id);
    if (!record) {
      throw new AppError('Legal page not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatLegalPage(record);
  }

  async getLegalPages(query = {}) {
    const result = await legalPageRepo.search(query);
    return {
      pages: result.rows.map(formatLegalPage),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicLegalPages(query = {}) {
    return this.getLegalPages({
      ...query,
      publicOnly: true,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
      limit: query.limit || 50,
    });
  }

  async getPublicLegalPageBySlug(slug) {
    const record = await legalPageRepo.findBySlug(slug);
    if (!record || record.status !== LEGAL_PAGE_STATUS.PUBLISHED) {
      throw new AppError('Legal page not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatLegalPage(record);
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(LEGAL_PAGE_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(LEGAL_PAGE_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }
    const record = await legalPageRepo.findById(id);
    if (!record) {
      throw new AppError('Legal page not found', HTTP_STATUS.NOT_FOUND);
    }
    await record.update({ status, updatedBy: admin?.id ?? null });
    await record.reload();
    await logActivity({
      adminId: admin?.id,
      action: 'legal_page.status_changed',
      entityType: 'LegalPage',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });
    return formatLegalPage(record);
  }
}

export default new LegalPageService();
