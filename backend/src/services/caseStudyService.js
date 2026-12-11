import sequelize from '../config/database.js';
import CaseStudyRepository from '../repositories/CaseStudyRepository.js';
import { getModels } from '../database/models/index.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  CASE_STUDY_STATUS,
} from '../constants/index.js';
import logger from '../utils/logger.js';
import {
  sanitizeShortDescription,
  sanitizeDescription,
} from '../validators/textValidators.js';

const caseStudyRepo = new CaseStudyRepository();

const parseJsonArray = (value, fieldName) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  throw new AppError(`${fieldName} must be an array`, HTTP_STATUS.BAD_REQUEST);
};

const parseJsonObjectOrArray = (value, fieldName) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'object') return value;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      throw new AppError(
        `${fieldName} must be a valid JSON object or array`,
        HTTP_STATUS.BAD_REQUEST
      );
    }
  }
  throw new AppError(
    `${fieldName} must be an object or array`,
    HTTP_STATUS.BAD_REQUEST
  );
};

const parseBoolean = (value) =>
  value === true || value === 'true' || value === 1 || value === '1';

const formatCaseStudy = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const assertRelatedEntities = async ({ serviceId, productId }) => {
  const { Service, Product } = getModels();

  if (serviceId !== undefined && serviceId !== null && serviceId !== '') {
    const service = await Service.findByPk(serviceId);
    if (!service) {
      throw new AppError('Service not found', HTTP_STATUS.BAD_REQUEST);
    }
  }

  if (productId !== undefined && productId !== null && productId !== '') {
    const product = await Product.findByPk(productId);
    if (!product) {
      throw new AppError('Product not found', HTTP_STATUS.BAD_REQUEST);
    }
  }
};

class CaseStudyService {
  async createCaseStudy(payload, admin, meta = {}) {
    const title = payload.title?.trim();
    const clientName = payload.clientName?.trim();
    const industry = payload.industry?.trim();
    const shortDescription = sanitizeShortDescription(payload.shortDescription);

    if (!title) {
      throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!clientName) {
      throw new AppError('Client name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!industry) {
      throw new AppError('Industry is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!shortDescription) {
      throw new AppError(
        'Short description is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    await assertRelatedEntities({
      serviceId: payload.serviceId,
      productId: payload.productId,
    });

    const baseSlug = payload.slug?.trim()
      ? slugify(payload.slug)
      : slugify(title);

    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      caseStudyRepo.slugExists(candidate)
    );

    const data = {
      title,
      slug,
      clientName,
      industry,
      shortDescription,
      clientLogo: payload.clientLogo ?? null,
      country: payload.country ?? null,
      projectDuration: payload.projectDuration ?? null,
      projectType: payload.projectType ?? null,
      serviceId: payload.serviceId || null,
      productId: payload.productId || null,
      challenge: payload.challenge != null ? sanitizeDescription(payload.challenge) : null,
      solution: payload.solution != null ? sanitizeDescription(payload.solution) : null,
      implementation:
        payload.implementation != null ? sanitizeDescription(payload.implementation) : null,
      result: payload.result != null ? sanitizeDescription(payload.result) : null,
      galleryImages:
        parseJsonArray(payload.galleryImages, 'galleryImages') ?? [],
      coverImage: payload.coverImage ?? null,
      bannerImage: payload.bannerImage ?? null,
      technologies: parseJsonArray(payload.technologies, 'technologies') ?? [],
      projectFeatures:
        parseJsonArray(payload.projectFeatures, 'projectFeatures') ?? [],
      projectStatistics:
        parseJsonObjectOrArray(
          payload.projectStatistics,
          'projectStatistics'
        ) ?? {},
      testimonial: payload.testimonial ?? null,
      clientWebsite: payload.clientWebsite ?? null,
      videoUrl:
        payload.videoUrl ??
        payload.video_url ??
        payload.youtubeUrl ??
        payload.youtube_url ??
        null,
      status: payload.status || CASE_STUDY_STATUS.DRAFT,
      isFeatured: Boolean(payload.isFeatured),
      displayOrder: payload.displayOrder ?? 0,
      seoTitle: payload.seoTitle ?? null,
      seoDescription: payload.seoDescription ?? null,
      seoKeywords: payload.seoKeywords ?? null,
      canonicalUrl: payload.canonicalUrl ?? null,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    };

    if (
      data.status &&
      !Object.values(CASE_STUDY_STATUS).includes(data.status)
    ) {
      throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
    }

    const created = await caseStudyRepo.create(data);
    const caseStudy = await caseStudyRepo.findByIdWithRelations(created.id);

    await logActivity({
      adminId: admin?.id,
      action: 'case_study.created',
      entityType: 'CaseStudy',
      entityId: created.id,
      details: { title: created.title, slug: created.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Created Case Study #${created.id}: ${created.title}`);
    return formatCaseStudy(caseStudy);
  }

  async updateCaseStudy(id, payload, admin, meta = {}) {
    const caseStudy = await caseStudyRepo.findById(id);
    if (!caseStudy) {
      throw new AppError('Case study not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};

    if (payload.title !== undefined) {
      updates.title = String(payload.title).trim();
      if (!updates.title) {
        throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
      }
    }

    if (payload.clientName !== undefined) {
      updates.clientName = String(payload.clientName).trim();
      if (!updates.clientName) {
        throw new AppError('Client name is required', HTTP_STATUS.BAD_REQUEST);
      }
    }

    if (payload.industry !== undefined) {
      updates.industry = String(payload.industry).trim();
      if (!updates.industry) {
        throw new AppError('Industry is required', HTTP_STATUS.BAD_REQUEST);
      }
    }

    if (payload.shortDescription !== undefined) {
      updates.shortDescription = sanitizeShortDescription(payload.shortDescription);
      if (!updates.shortDescription) {
        throw new AppError(
          'Short description is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    if (payload.slug !== undefined || payload.title !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.title ?? caseStudy.title);

      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        caseStudyRepo.slugExists(candidate, caseStudy.id)
      );
    }

    await assertRelatedEntities({
      serviceId: payload.serviceId,
      productId: payload.productId,
    });

    const simpleFields = [
      'clientLogo',
      'country',
      'projectDuration',
      'projectType',
      'coverImage',
      'bannerImage',
      'testimonial',
      'clientWebsite',
      'videoUrl',
      'seoTitle',
      'seoDescription',
      'seoKeywords',
      'canonicalUrl',
    ];

    simpleFields.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] = payload[field] === '' ? null : payload[field];
      }
    });

    if (payload.video_url !== undefined && updates.videoUrl === undefined) {
      updates.videoUrl = payload.video_url === '' ? null : payload.video_url;
    }
    if (payload.youtube_url !== undefined && updates.videoUrl === undefined) {
      updates.videoUrl = payload.youtube_url === '' ? null : payload.youtube_url;
    }

    ['challenge', 'solution', 'implementation', 'result'].forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] =
          payload[field] === '' || payload[field] == null
            ? null
            : sanitizeDescription(payload[field]);
      }
    });

    if (payload.serviceId !== undefined) {
      updates.serviceId = payload.serviceId || null;
    }
    if (payload.productId !== undefined) {
      updates.productId = payload.productId || null;
    }

    if (payload.galleryImages !== undefined) {
      updates.galleryImages =
        parseJsonArray(payload.galleryImages, 'galleryImages') ?? [];
    }
    if (payload.technologies !== undefined) {
      updates.technologies =
        parseJsonArray(payload.technologies, 'technologies') ?? [];
    }
    if (payload.projectFeatures !== undefined) {
      updates.projectFeatures =
        parseJsonArray(payload.projectFeatures, 'projectFeatures') ?? [];
    }
    if (payload.projectStatistics !== undefined) {
      updates.projectStatistics =
        parseJsonObjectOrArray(
          payload.projectStatistics,
          'projectStatistics'
        ) ?? {};
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }
    if (payload.isFeatured !== undefined) {
      updates.isFeatured = parseBoolean(payload.isFeatured);
    }
    if (payload.status !== undefined) {
      if (!Object.values(CASE_STUDY_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    updates.updatedBy = admin?.id ?? null;

    await caseStudy.update(updates);
    const refreshed = await caseStudyRepo.findByIdWithRelations(caseStudy.id);

    await logActivity({
      adminId: admin?.id,
      action: 'case_study.updated',
      entityType: 'CaseStudy',
      entityId: caseStudy.id,
      details: { title: refreshed.title, fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    logger.info(`Updated Case Study #${caseStudy.id}: ${refreshed.title}`);
    return formatCaseStudy(refreshed);
  }

  async deleteCaseStudy(id, admin, meta = {}) {
    const caseStudy = await caseStudyRepo.findById(id);
    if (!caseStudy) {
      throw new AppError('Case study not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatCaseStudy(caseStudy);

    // Clear junction rows explicitly (safe even with soft-delete)
    try {
      const { TeamMemberCaseStudy } = getModels();
      if (TeamMemberCaseStudy) {
        await TeamMemberCaseStudy.destroy({
          where: { caseStudyId: id },
          force: true,
        });
      }
    } catch (err) {
      logger.warn(`Could not clear team links for Case Study #${id}: ${err.message}`);
    }

    await caseStudy.destroy();

    try {
      await logActivity({
        adminId: admin?.id,
        action: 'case_study.deleted',
        entityType: 'CaseStudy',
        entityId: id,
        details: { title: snapshot.title, slug: snapshot.slug },
        ipAddress: meta.ip,
      });
    } catch (err) {
      logger.warn(`Activity log failed after deleting Case Study #${id}: ${err.message}`);
    }

    logger.info(`Deleted Case Study #${id}: ${snapshot.title}`);
    return snapshot;
  }

  async getCaseStudyById(id) {
    const caseStudy = await caseStudyRepo.findByIdWithRelations(id);
    if (!caseStudy) {
      throw new AppError('Case study not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatCaseStudy(caseStudy);
  }

  async getCaseStudies(query = {}) {
    const result = await caseStudyRepo.search(query);
    return {
      caseStudies: result.rows.map(formatCaseStudy),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicCaseStudies(query = {}) {
    return this.getCaseStudies({
      ...query,
      status: CASE_STUDY_STATUS.PUBLISHED,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
    });
  }

  async getCaseStudyBySlug(slug) {
    const caseStudy = await caseStudyRepo.findBySlug(slug, {
      where: { status: CASE_STUDY_STATUS.PUBLISHED },
    });

    if (!caseStudy) {
      throw new AppError('Case study not found', HTTP_STATUS.NOT_FOUND);
    }

    return formatCaseStudy(caseStudy);
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(CASE_STUDY_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(CASE_STUDY_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const caseStudy = await caseStudyRepo.findById(id);
    if (!caseStudy) {
      throw new AppError('Case study not found', HTTP_STATUS.NOT_FOUND);
    }

    await caseStudy.update({
      status,
      updatedBy: admin?.id ?? null,
    });

    const refreshed = await caseStudyRepo.findByIdWithRelations(id);

    const action =
      status === CASE_STUDY_STATUS.PUBLISHED
        ? 'case_study.published'
        : status === CASE_STUDY_STATUS.ARCHIVED
          ? 'case_study.archived'
          : 'case_study.status_changed';

    await logActivity({
      adminId: admin?.id,
      action,
      entityType: 'CaseStudy',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });

    if (status === CASE_STUDY_STATUS.PUBLISHED) {
      logger.info(`Case Study Published #${id}: ${refreshed.title}`);
    } else {
      logger.info(`Case Study #${id} status → ${status}`);
    }

    return formatCaseStudy(refreshed);
  }

  async toggleFeatured(id, isFeatured, admin, meta = {}) {
    const caseStudy = await caseStudyRepo.findById(id);
    if (!caseStudy) {
      throw new AppError('Case study not found', HTTP_STATUS.NOT_FOUND);
    }

    const nextValue =
      isFeatured === undefined || isFeatured === null
        ? !caseStudy.isFeatured
        : parseBoolean(isFeatured);

    await caseStudy.update({
      isFeatured: nextValue,
      updatedBy: admin?.id ?? null,
    });

    const refreshed = await caseStudyRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'case_study.featured',
      entityType: 'CaseStudy',
      entityId: id,
      details: { isFeatured: nextValue },
      ipAddress: meta.ip,
    });

    logger.info(
      `Case Study Featured #${id}: ${refreshed.title} → ${nextValue}`
    );
    return formatCaseStudy(refreshed);
  }

  async reorderCaseStudies(items, admin, meta = {}) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError(
        'items must be a non-empty array of { id, displayOrder }',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const normalized = items.map((item) => ({
      id: parseInt(item.id, 10),
      displayOrder: parseInt(item.displayOrder, 10),
    }));

    if (
      normalized.some(
        (item) =>
          !item.id ||
          Number.isNaN(item.id) ||
          Number.isNaN(item.displayOrder) ||
          item.displayOrder < 0
      )
    ) {
      throw new AppError(
        'Each item requires a valid id and displayOrder (>= 0)',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const transaction = await sequelize.transaction();
    try {
      await caseStudyRepo.reorder(normalized, transaction);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    await logActivity({
      adminId: admin?.id,
      action: 'case_study.reordered',
      entityType: 'CaseStudy',
      entityId: null,
      details: { items: normalized },
      ipAddress: meta.ip,
    });

    logger.info(`Reordered ${normalized.length} case studies`);

    const { caseStudies } = await this.getCaseStudies({
      limit: 100,
      sort: 'display_order',
      order: 'ASC',
    });

    return caseStudies;
  }
}

export default new CaseStudyService();
