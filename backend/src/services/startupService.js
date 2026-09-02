import StartupRepository from '../repositories/StartupRepository.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, STARTUP_STATUS, STARTUP_STAGE } from '../constants/index.js';
import logger from '../utils/logger.js';

const startupRepo = new StartupRepository();

const formatStartup = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const cleanText = (value) => {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text || null;
};

class StartupService {
  async createStartup(payload, admin, meta = {}) {
    const title = String(payload.title || '').trim();
    if (!title) throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);

    const status = payload.status || STARTUP_STATUS.ACTIVE;
    const stage = payload.stage || STARTUP_STAGE.IDEA;
    if (!Object.values(STARTUP_STATUS).includes(status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }
    if (!Object.values(STARTUP_STAGE).includes(stage)) {
      throw new AppError('Invalid stage', HTTP_STATUS.BAD_REQUEST);
    }

    const baseSlug = payload.slug?.trim() ? slugify(payload.slug) : slugify(title);
    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      startupRepo.slugExists(candidate)
    );

    const created = await startupRepo.create({
      title,
      slug,
      tagline: cleanText(payload.tagline),
      description: cleanText(payload.description),
      image: cleanText(payload.image),
      category: cleanText(payload.category),
      stage,
      technology: cleanText(payload.technology),
      projectUrl: cleanText(payload.projectUrl ?? payload.project_url),
      demoUrl: cleanText(payload.demoUrl ?? payload.demo_url),
      isFeatured: !!(payload.isFeatured ?? payload.is_featured),
      displayOrder: payload.displayOrder ?? payload.display_order ?? 0,
      status,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'startup.created',
      entityType: 'Startup',
      entityId: created.id,
      details: { title, slug, status },
      ipAddress: meta.ip,
    });
    logger.info(`Created Startup #${created.id}: ${title}`);
    return formatStartup(created);
  }

  async updateStartup(id, payload, admin, meta = {}) {
    const record = await startupRepo.findById(id);
    if (!record) throw new AppError('Startup not found', HTTP_STATUS.NOT_FOUND);

    const updates = { updatedBy: admin?.id ?? null };

    if (payload.title !== undefined) {
      updates.title = String(payload.title).trim();
      if (!updates.title) throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (payload.slug !== undefined || payload.title !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.title ?? record.title);
      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        startupRepo.slugExists(candidate, record.id)
      );
    }
    if (payload.tagline !== undefined) updates.tagline = cleanText(payload.tagline);
    if (payload.description !== undefined) updates.description = cleanText(payload.description);
    if (payload.image !== undefined) updates.image = cleanText(payload.image);
    if (payload.category !== undefined) updates.category = cleanText(payload.category);
    if (payload.technology !== undefined) updates.technology = cleanText(payload.technology);
    if (payload.projectUrl !== undefined || payload.project_url !== undefined) {
      updates.projectUrl = cleanText(payload.projectUrl ?? payload.project_url);
    }
    if (payload.demoUrl !== undefined || payload.demo_url !== undefined) {
      updates.demoUrl = cleanText(payload.demoUrl ?? payload.demo_url);
    }
    if (payload.isFeatured !== undefined || payload.is_featured !== undefined) {
      updates.isFeatured = !!(payload.isFeatured ?? payload.is_featured);
    }
    if (payload.displayOrder !== undefined || payload.display_order !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder ?? payload.display_order, 10) || 0;
    }
    if (payload.stage !== undefined) {
      if (!Object.values(STARTUP_STAGE).includes(payload.stage)) {
        throw new AppError('Invalid stage', HTTP_STATUS.BAD_REQUEST);
      }
      updates.stage = payload.stage;
    }
    if (payload.status !== undefined) {
      if (!Object.values(STARTUP_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    await record.update(updates);
    await record.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'startup.updated',
      entityType: 'Startup',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });
    return formatStartup(record);
  }

  async deleteStartup(id, admin, meta = {}) {
    const record = await startupRepo.findById(id);
    if (!record) throw new AppError('Startup not found', HTTP_STATUS.NOT_FOUND);
    const snapshot = formatStartup(record);
    await record.destroy();
    await logActivity({
      adminId: admin?.id,
      action: 'startup.deleted',
      entityType: 'Startup',
      entityId: id,
      details: { title: snapshot.title },
      ipAddress: meta.ip,
    });
    return snapshot;
  }

  async getStartupById(id) {
    const record = await startupRepo.findById(id);
    if (!record) throw new AppError('Startup not found', HTTP_STATUS.NOT_FOUND);
    return formatStartup(record);
  }

  async getStartupBySlug(slug, { publicOnly = false } = {}) {
    const where = publicOnly ? { status: STARTUP_STATUS.ACTIVE } : {};
    const record = await startupRepo.findBySlug(slug, { where });
    if (!record) throw new AppError('Startup not found', HTTP_STATUS.NOT_FOUND);
    return formatStartup(record);
  }

  async getStartups(query = {}) {
    const result = await startupRepo.search(query);
    return {
      startups: result.rows.map(formatStartup),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicStartups(query = {}) {
    return this.getStartups({
      ...query,
      publicOnly: true,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
      limit: query.limit || 50,
    });
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(STARTUP_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(STARTUP_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }
    const record = await startupRepo.findById(id);
    if (!record) throw new AppError('Startup not found', HTTP_STATUS.NOT_FOUND);
    await record.update({ status, updatedBy: admin?.id ?? null });
    await record.reload();
    await logActivity({
      adminId: admin?.id,
      action: 'startup.status_changed',
      entityType: 'Startup',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });
    return formatStartup(record);
  }
}

export default new StartupService();
