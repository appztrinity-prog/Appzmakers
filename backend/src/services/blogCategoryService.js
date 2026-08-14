import BlogCategoryRepository from '../repositories/BlogCategoryRepository.js';
import { getModels } from '../database/models/index.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  BLOG_CATEGORY_STATUS,
} from '../constants/index.js';
import logger from '../utils/logger.js';

const categoryRepo = new BlogCategoryRepository();

const formatCategory = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

class BlogCategoryService {
  async createCategory(payload, admin, meta = {}) {
    const name = payload.name?.trim();
    if (!name) {
      throw new AppError('Category name is required', HTTP_STATUS.BAD_REQUEST);
    }

    const baseSlug = payload.slug?.trim()
      ? slugify(payload.slug)
      : slugify(name);
    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      categoryRepo.slugExists(candidate)
    );

    const status = payload.status || BLOG_CATEGORY_STATUS.ACTIVE;
    if (!Object.values(BLOG_CATEGORY_STATUS).includes(status)) {
      throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
    }

    const category = await categoryRepo.create({
      name,
      slug,
      description: payload.description ?? null,
      displayOrder: payload.displayOrder ?? 0,
      status,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'blog_category.created',
      entityType: 'BlogCategory',
      entityId: category.id,
      details: { name: category.name, slug: category.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Created Blog Category #${category.id}: ${category.name}`);
    return formatCategory(category);
  }

  async updateCategory(id, payload, admin, meta = {}) {
    const category = await categoryRepo.findById(id);
    if (!category) {
      throw new AppError('Blog category not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};

    if (payload.name !== undefined) {
      updates.name = String(payload.name).trim();
      if (!updates.name) {
        throw new AppError(
          'Category name is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    if (payload.slug !== undefined || payload.name !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.name ?? category.name);
      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        categoryRepo.slugExists(candidate, category.id)
      );
    }

    if (payload.description !== undefined) {
      updates.description =
        payload.description === '' ? null : payload.description;
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }
    if (payload.status !== undefined) {
      if (!Object.values(BLOG_CATEGORY_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    await category.update(updates);
    await category.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'blog_category.updated',
      entityType: 'BlogCategory',
      entityId: category.id,
      details: { name: category.name, fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    logger.info(`Updated Blog Category #${category.id}: ${category.name}`);
    return formatCategory(category);
  }

  async deleteCategory(id, admin, meta = {}) {
    const category = await categoryRepo.findById(id);
    if (!category) {
      throw new AppError('Blog category not found', HTTP_STATUS.NOT_FOUND);
    }

    const { Blog } = getModels();
    const blogCount = await Blog.count({ where: { categoryId: id } });
    if (blogCount > 0) {
      throw new AppError(
        'Cannot delete category with blogs. Reassign blogs first.',
        HTTP_STATUS.CONFLICT
      );
    }

    const snapshot = formatCategory(category);
    await category.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'blog_category.deleted',
      entityType: 'BlogCategory',
      entityId: id,
      details: { name: snapshot.name, slug: snapshot.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Deleted Blog Category #${id}: ${snapshot.name}`);
    return snapshot;
  }

  async getCategoryById(id) {
    const category = await categoryRepo.findById(id);
    if (!category) {
      throw new AppError('Blog category not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatCategory(category);
  }

  async getCategories(query = {}) {
    const result = await categoryRepo.search(query);
    return {
      categories: result.rows.map(formatCategory),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }
}

export default new BlogCategoryService();
