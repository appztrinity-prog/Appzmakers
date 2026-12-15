import sequelize from '../config/database.js';
import ServiceRepository from '../repositories/ServiceRepository.js';
import ServiceCategoryRepository from '../repositories/ServiceCategoryRepository.js';
import serviceCategoryService from './serviceCategoryService.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  MESSAGES,
  SERVICE_STATUS,
} from '../constants/index.js';
import logger from '../utils/logger.js';
import {
  sanitizeShortDescription,
  sanitizeDescription,
} from '../validators/textValidators.js';

const serviceRepo = new ServiceRepository();
const categoryRepo = new ServiceCategoryRepository();

const parseJsonArray = (value, fieldName) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // allow comma-separated strings
      return value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  throw new AppError(`${fieldName} must be an array`, HTTP_STATUS.BAD_REQUEST);
};

const formatCategory = (category) => {
  if (!category) return null;
  const data = typeof category.toJSON === 'function' ? category.toJSON() : { ...category };
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    icon: data.icon || '',
    description: data.description || '',
  };
};

const formatSubcategory = (subcategory) => {
  if (!subcategory) return null;
  const data = typeof subcategory.toJSON === 'function' ? subcategory.toJSON() : { ...subcategory };
  return {
    id: data.id,
    categoryId: data.categoryId ?? data.category_id,
    name: data.name,
    slug: data.slug,
    description: data.description || '',
  };
};

const formatService = (record) => {
  if (!record) return null;
  const data = typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  delete data.seoTitle;
  delete data.seoDescription;
  delete data.seoKeywords;
  if (data.category) {
    data.category = formatCategory(data.category);
  }
  if (data.subcategory) {
    data.subcategory = formatSubcategory(data.subcategory);
  }
  return data;
};

const parseCategoryId = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) || parsed < 1 ? null : parsed;
};

const readNewMainCategoryPayload = (payload) => {
  const nested = payload.newMainCategory || payload.new_main_category;
  if (nested && typeof nested === 'object') {
    return {
      name: nested.name || nested.mainCategoryName,
      description: nested.description,
      icon: nested.icon,
    };
  }
  const name = payload.mainCategoryName || payload.new_main_category_name || payload.newMainCategoryName;
  if (!name) return null;
  return {
    name,
    description: payload.new_main_category_description || payload.mainCategoryDescription,
    icon: payload.new_main_category_icon || payload.mainCategoryIcon,
  };
};

class ServiceService {
  async createService(payload, admin, meta = {}) {
    const title = payload.title?.trim();
    const description = payload.description?.trim();

    if (!title) {
      throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!description) {
      throw new AppError('Description is required', HTTP_STATUS.BAD_REQUEST);
    }

    const baseSlug = payload.slug?.trim()
      ? slugify(payload.slug)
      : slugify(title);

    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      serviceRepo.slugExists(candidate)
    );

    const data = {
      title,
      slug,
      description: sanitizeDescription(description),
      shortDescription: sanitizeShortDescription(payload.shortDescription),
      icon: payload.icon ?? null,
      featuredImage: payload.featuredImage ?? null,
      bannerImage: payload.bannerImage ?? null,
      heading: payload.heading ?? null,
      features: parseJsonArray(payload.features, 'features') ?? [],
      technologies: parseJsonArray(payload.technologies, 'technologies') ?? [],
      keyBenefits: parseJsonArray(payload.keyBenefits, 'keyBenefits') ?? [],
      idealFor: parseJsonArray(payload.idealFor, 'idealFor') ?? [],
      industries: parseJsonArray(payload.industries, 'industries') ?? [],
      developmentProcess: parseJsonArray(payload.developmentProcess, 'developmentProcess') ?? [],
      whyChooseUs: parseJsonArray(payload.whyChooseUs, 'whyChooseUs') ?? [],
      startingPrice:
        payload.startingPrice !== undefined && payload.startingPrice !== ''
          ? payload.startingPrice
          : null,
      displayOrder: payload.displayOrder ?? 0,
      isFeatured: Boolean(payload.isFeatured),
      status: payload.status || SERVICE_STATUS.DRAFT,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    };

    if (
      data.status &&
      !Object.values(SERVICE_STATUS).includes(data.status)
    ) {
      throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
    }

    const categoryId = parseCategoryId(payload.categoryId);
    const newMain = readNewMainCategoryPayload(payload);

    if (!categoryId && newMain?.name) {
      const createdMain = await serviceCategoryService.createMainCategory(newMain, admin, meta);
      data.categoryId = createdMain.id;
    } else if (categoryId) {
      const category = await categoryRepo.findById(categoryId);
      if (!category) {
        throw new AppError('Service category not found', HTTP_STATUS.BAD_REQUEST);
      }
      data.categoryId = categoryId;
    }

    const service = await serviceRepo.create(data);
    const created = await serviceRepo.findByIdWithRelations(service.id);

    await logActivity({
      adminId: admin?.id,
      action: 'service.created',
      entityType: 'Service',
      entityId: created.id,
      details: {
        title: created.title,
        slug: created.slug,
        categoryId: data.categoryId ?? null,
      },
      ipAddress: meta.ip,
    });

    logger.info(`Created Service #${created.id}: ${created.title}`);
    return formatService(created);
  }

  async updateService(id, payload, admin, meta = {}) {
    const service = await serviceRepo.findById(id);
    if (!service) {
      throw new AppError('Service not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};

    if (payload.title !== undefined) {
      updates.title = String(payload.title).trim();
      if (!updates.title) {
        throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
      }
    }

    if (payload.description !== undefined) {
      updates.description = sanitizeDescription(payload.description);
      if (!updates.description) {
        throw new AppError('Description is required', HTTP_STATUS.BAD_REQUEST);
      }
    }

    if (payload.slug !== undefined || payload.title !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.title ?? service.title);

      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        serviceRepo.slugExists(candidate, service.id)
      );
    }

    const simpleFields = [
      'icon',
      'featuredImage',
      'bannerImage',
      'heading',
    ];

    simpleFields.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] = payload[field] === '' ? null : payload[field];
      }
    });

    if (payload.shortDescription !== undefined) {
      updates.shortDescription = sanitizeShortDescription(payload.shortDescription);
    }

    if (payload.features !== undefined) {
      updates.features = parseJsonArray(payload.features, 'features') ?? [];
    }
    if (payload.technologies !== undefined) {
      updates.technologies =
        parseJsonArray(payload.technologies, 'technologies') ?? [];
    }
    if (payload.keyBenefits !== undefined) {
      updates.keyBenefits =
        parseJsonArray(payload.keyBenefits, 'keyBenefits') ?? [];
    }
    if (payload.idealFor !== undefined) {
      updates.idealFor = parseJsonArray(payload.idealFor, 'idealFor') ?? [];
    }
    if (payload.industries !== undefined) {
      updates.industries = parseJsonArray(payload.industries, 'industries') ?? [];
    }
    if (payload.developmentProcess !== undefined) {
      updates.developmentProcess =
        parseJsonArray(payload.developmentProcess, 'developmentProcess') ?? [];
    }
    if (payload.whyChooseUs !== undefined) {
      updates.whyChooseUs =
        parseJsonArray(payload.whyChooseUs, 'whyChooseUs') ?? [];
    }
    if (payload.startingPrice !== undefined) {
      updates.startingPrice =
        payload.startingPrice === '' || payload.startingPrice === null
          ? null
          : payload.startingPrice;
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }
    if (payload.isFeatured !== undefined) {
      updates.isFeatured =
        payload.isFeatured === true ||
        payload.isFeatured === 'true' ||
        payload.isFeatured === 1 ||
        payload.isFeatured === '1';
    }
    if (payload.status !== undefined) {
      if (!Object.values(SERVICE_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    if (payload.categoryId !== undefined) {
      const categoryId = parseCategoryId(payload.categoryId);
      if (categoryId) {
        const category = await categoryRepo.findById(categoryId);
        if (!category) {
          throw new AppError('Service category not found', HTTP_STATUS.BAD_REQUEST);
        }
        updates.categoryId = categoryId;
      } else {
        const newMain = readNewMainCategoryPayload(payload);
        if (newMain?.name) {
          const createdMain = await serviceCategoryService.createMainCategory(
            newMain,
            admin,
            meta
          );
          updates.categoryId = createdMain.id;
        } else {
          updates.categoryId = null;
        }
      }
    }

    updates.updatedBy = admin?.id ?? null;

    await service.update(updates);
    const updated = await serviceRepo.findByIdWithRelations(service.id);

    await logActivity({
      adminId: admin?.id,
      action: 'service.updated',
      entityType: 'Service',
      entityId: service.id,
      details: { title: updated.title, fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    logger.info(`Updated Service #${service.id}: ${updated.title}`);
    return formatService(updated);
  }

  async deleteService(id, admin, meta = {}) {
    const service = await serviceRepo.findById(id);
    if (!service) {
      throw new AppError('Service not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatService(service);
    await service.destroy(); // soft delete (paranoid)

    await logActivity({
      adminId: admin?.id,
      action: 'service.deleted',
      entityType: 'Service',
      entityId: id,
      details: { title: snapshot.title, slug: snapshot.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Deleted Service #${id}: ${snapshot.title}`);
    return snapshot;
  }

  async getServiceById(id) {
    const service = await serviceRepo.findByIdWithRelations(id);
    if (!service) {
      throw new AppError('Service not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatService(service);
  }

  async getServices(query = {}) {
    const result = await serviceRepo.search(query);
    return {
      services: result.rows.map(formatService),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicServices(query = {}) {
    return this.getServices({
      ...query,
      status: SERVICE_STATUS.ACTIVE,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
    });
  }

  async getServiceBySlug(slug) {
    const service = await serviceRepo.findBySlug(slug, {
      where: { status: SERVICE_STATUS.ACTIVE },
    });

    if (!service) {
      throw new AppError('Service not found', HTTP_STATUS.NOT_FOUND);
    }

    return formatService(service);
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(SERVICE_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(SERVICE_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const service = await serviceRepo.findById(id);
    if (!service) {
      throw new AppError('Service not found', HTTP_STATUS.NOT_FOUND);
    }

    await service.update({
      status,
      updatedBy: admin?.id ?? null,
    });
    await service.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'service.status_changed',
      entityType: 'Service',
      entityId: service.id,
      details: { status },
      ipAddress: meta.ip,
    });

    logger.info(`Service #${id} status → ${status}`);
    return formatService(service);
  }

  async reorderServices(items, admin, meta = {}) {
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
      await serviceRepo.reorder(normalized, transaction);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    await logActivity({
      adminId: admin?.id,
      action: 'service.reordered',
      entityType: 'Service',
      entityId: null,
      details: { items: normalized },
      ipAddress: meta.ip,
    });

    logger.info(`Reordered ${normalized.length} services`);

    const { services } = await this.getServices({
      limit: 100,
      sort: 'display_order',
      order: 'ASC',
    });

    return services;
  }
}

export default new ServiceService();
