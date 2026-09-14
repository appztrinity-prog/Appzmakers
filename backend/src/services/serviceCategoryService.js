import ServiceCategoryRepository from '../repositories/ServiceCategoryRepository.js';
import ServiceSubcategoryRepository from '../repositories/ServiceSubcategoryRepository.js';
import ServiceRepository from '../repositories/ServiceRepository.js';
import { getModels } from '../database/models/index.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, SERVICE_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const categoryRepo = new ServiceCategoryRepository();
const subcategoryRepo = new ServiceSubcategoryRepository();
const serviceRepo = new ServiceRepository();

const formatCategory = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const formatSubcategory = (record) => {
  if (!record) return null;
  const data = typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  return {
    id: data.id,
    categoryId: data.categoryId ?? data.category_id,
    name: data.name,
    slug: data.slug,
    description: data.description || '',
    sortOrder: data.sortOrder ?? data.sort_order ?? 0,
    isActive: data.isActive ?? data.is_active ?? true,
  };
};

const formatServiceSummary = (record) => {
  const data = typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  delete data.seoTitle;
  delete data.seoDescription;
  delete data.seoKeywords;
  if (data.subcategory) {
    data.subcategory = formatSubcategory(data.subcategory);
  }
  return data;
};

const SERVICE_SUMMARY_ATTRS = [
  'id',
  'title',
  'slug',
  'shortDescription',
  'description',
  'icon',
  'featuredImage',
  'heading',
  'features',
  'technologies',
  'keyBenefits',
  'idealFor',
  'displayOrder',
  'isFeatured',
  'status',
  'categoryId',
  'subcategoryId',
];

class ServiceCategoryService {
  async createMainCategory(payload, admin, meta = {}, transaction = null) {
    const name = String(payload.name || payload.mainCategoryName || '').trim();
    if (!name) {
      throw new AppError('Main category name is required', HTTP_STATUS.BAD_REQUEST);
    }

    const baseSlug = payload.slug?.trim() ? slugify(payload.slug) : slugify(name);
    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      categoryRepo.slugExists(candidate)
    );

    const category = await categoryRepo.create(
      {
        name,
        slug,
        description: payload.description ?? null,
        icon: payload.icon ?? null,
        sortOrder: payload.sortOrder ?? 0,
        isActive:
          payload.isActive !== undefined
            ? Boolean(payload.isActive)
            : payload.status !== undefined
              ? payload.status === 'active'
              : true,
      },
      transaction ? { transaction } : undefined
    );

    await logActivity({
      adminId: admin?.id,
      action: 'service_category.created',
      entityType: 'ServiceCategory',
      entityId: category.id,
      details: { name: category.name, slug: category.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Created Service Category #${category.id}: ${category.name}`);
    return formatCategory(category);
  }

  async createSubcategory(categoryId, payload, admin, meta = {}, transaction = null) {
    const name = String(payload.name || payload.subcategoryName || '').trim();
    if (!name) {
      throw new AppError('Sub category name is required', HTTP_STATUS.BAD_REQUEST);
    }

    const category = await categoryRepo.findById(categoryId, transaction ? { transaction } : undefined);
    if (!category) {
      throw new AppError('Main category not found', HTTP_STATUS.BAD_REQUEST);
    }

    const baseSlug = payload.slug?.trim() ? slugify(payload.slug) : slugify(name);
    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      subcategoryRepo.slugExistsInCategory(categoryId, candidate)
    );

    const subcategory = await subcategoryRepo.create(
      {
        categoryId,
        name,
        slug,
        description: payload.description ?? null,
        sortOrder: payload.sortOrder ?? 0,
        isActive: true,
      },
      transaction ? { transaction } : undefined
    );

    await logActivity({
      adminId: admin?.id,
      action: 'service_subcategory.created',
      entityType: 'ServiceSubcategory',
      entityId: subcategory.id,
      details: { name: subcategory.name, categoryId },
      ipAddress: meta.ip,
    });

    logger.info(`Created Service Subcategory #${subcategory.id}: ${subcategory.name}`);
    return formatSubcategory(subcategory);
  }

  async getPublicCatalog() {
    const { Service } = getModels();
    const categories = await categoryRepo.findAll({
      where: { isActive: true },
      order: [
        ['sortOrder', 'ASC'],
        ['id', 'ASC'],
      ],
      include: [
        {
          model: Service,
          as: 'services',
          required: false,
          where: { status: SERVICE_STATUS.ACTIVE },
          attributes: SERVICE_SUMMARY_ATTRS,
          separate: true,
          order: [
            ['displayOrder', 'ASC'],
            ['id', 'ASC'],
          ],
        },
      ],
    });

    const mapped = categories.map((row) => {
      const cat = formatCategory(row);
      const services = (cat.services || []).map(formatServiceSummary);

      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description || '',
        icon: cat.icon || '',
        sortOrder: cat.sortOrder ?? cat.sort_order ?? 0,
        services,
      };
    });

    const categorizedIds = new Set(mapped.flatMap((c) => (c.services || []).map((s) => s.id)));

    const uncategorizedResult = await serviceRepo.search({
      status: SERVICE_STATUS.ACTIVE,
      limit: 100,
      sort: 'display_order',
      order: 'ASC',
    });

    const uncategorized = uncategorizedResult.rows
      .map(formatServiceSummary)
      .filter((s) => !categorizedIds.has(s.id));

    return { categories: mapped, uncategorized };
  }

  async getAdminCategories() {
    const { Service } = getModels();
    const rows = await categoryRepo.findAll({
      order: [
        ['sortOrder', 'ASC'],
        ['id', 'ASC'],
      ],
      include: [
        {
          model: Service,
          as: 'services',
          attributes: ['id'],
          required: false,
        },
      ],
    });

    return rows.map((row) => {
      const cat = formatCategory(row);
      const serviceCount = Array.isArray(cat.services) ? cat.services.length : 0;
      delete cat.services;
      return {
        ...cat,
        isActive: cat.isActive ?? cat.is_active ?? true,
        serviceCount,
      };
    });
  }

  async updateMainCategory(id, payload, admin, meta = {}) {
    const category = await categoryRepo.findById(id);
    if (!category) {
      throw new AppError('Service category not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    if (payload.name !== undefined) {
      const name = String(payload.name || '').trim();
      if (!name) {
        throw new AppError('Main category name is required', HTTP_STATUS.BAD_REQUEST);
      }
      updates.name = name;
    }
    if (payload.description !== undefined) {
      updates.description = payload.description === '' ? null : payload.description;
    }
    if (payload.icon !== undefined) {
      updates.icon = payload.icon === '' ? null : payload.icon;
    }
    if (payload.sortOrder !== undefined) {
      updates.sortOrder = parseInt(payload.sortOrder, 10) || 0;
    }
    if (payload.isActive !== undefined) {
      updates.isActive = Boolean(payload.isActive);
    }
    if (payload.status !== undefined) {
      updates.isActive = payload.status === 'active' || payload.status === true;
    }
    if (payload.slug !== undefined || payload.name !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.name ?? category.name);
      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        categoryRepo.slugExists(candidate, category.id)
      );
    }

    if (Object.keys(updates).length) {
      await category.update(updates);
    }

    await logActivity({
      adminId: admin?.id,
      action: 'service_category.updated',
      entityType: 'ServiceCategory',
      entityId: category.id,
      details: { name: category.name, updates },
      ipAddress: meta.ip,
    });

    const refreshed = await categoryRepo.findById(id);
    return formatCategory(refreshed);
  }

  async changeStatus(id, statusOrActive, admin, meta = {}) {
    let isActive;
    if (typeof statusOrActive === 'boolean') {
      isActive = statusOrActive;
    } else if (statusOrActive === 'active' || statusOrActive === true || statusOrActive === 'true') {
      isActive = true;
    } else if (statusOrActive === 'inactive' || statusOrActive === false || statusOrActive === 'false') {
      isActive = false;
    } else {
      throw new AppError('Status must be active or inactive', HTTP_STATUS.BAD_REQUEST);
    }

    const category = await categoryRepo.findById(id);
    if (!category) {
      throw new AppError('Service category not found', HTTP_STATUS.NOT_FOUND);
    }

    await category.update({ isActive });

    await logActivity({
      adminId: admin?.id,
      action: 'service_category.status_changed',
      entityType: 'ServiceCategory',
      entityId: category.id,
      details: { isActive },
      ipAddress: meta.ip,
    });

    return formatCategory(category);
  }

  async deleteMainCategory(id, admin, meta = {}) {
    const { Service, ServiceSubcategory } = getModels();
    const category = await categoryRepo.findById(id);
    if (!category) {
      throw new AppError('Service category not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatCategory(category);

    await Service.update(
      { categoryId: null, subcategoryId: null },
      { where: { categoryId: id } }
    );

    await ServiceSubcategory.destroy({ where: { categoryId: id } });
    await category.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'service_category.deleted',
      entityType: 'ServiceCategory',
      entityId: id,
      details: { name: snapshot.name, slug: snapshot.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Deleted Service Category #${id}: ${snapshot.name}`);
    return snapshot;
  }

  async getCategoryBySlug(slug) {
    const { Service } = getModels();
    const row = await categoryRepo.findBySlug(slug, {
      include: [
        {
          model: Service,
          as: 'services',
          required: false,
          where: { status: SERVICE_STATUS.ACTIVE },
        },
      ],
    });
    if (!row || row.isActive === false) return null;
    const cat = formatCategory(row);
    return {
      ...cat,
      services: (cat.services || []).map(formatServiceSummary),
    };
  }
}

export default new ServiceCategoryService();
