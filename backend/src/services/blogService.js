import sequelize from '../config/database.js';
import BlogRepository from '../repositories/BlogRepository.js';
import BlogCategoryRepository from '../repositories/BlogCategoryRepository.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import {
  calculateReadingTime,
  formatReadingTime,
} from '../utils/readingTime.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, BLOG_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const blogRepo = new BlogRepository();
const categoryRepo = new BlogCategoryRepository();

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

const parseBoolean = (value) =>
  value === true || value === 'true' || value === 1 || value === '1';

const formatBlog = (record) => {
  if (!record) return null;
  const data =
    typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  return {
    ...data,
    readingTimeLabel: formatReadingTime(data.readingTime),
  };
};

const resolvePublishedAt = (status, publishedAt, existing = null) => {
  if (status === BLOG_STATUS.PUBLISHED) {
    if (publishedAt) return new Date(publishedAt);
    if (existing?.publishedAt) return existing.publishedAt;
    return new Date();
  }
  if (status === BLOG_STATUS.SCHEDULED) {
    if (!publishedAt) {
      throw new AppError(
        'publishedAt is required when status is scheduled',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    const date = new Date(publishedAt);
    if (Number.isNaN(date.getTime())) {
      throw new AppError('publishedAt must be a valid date', HTTP_STATUS.BAD_REQUEST);
    }
    if (date.getTime() <= Date.now()) {
      throw new AppError(
        'publishedAt must be in the future for scheduled blogs',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    return date;
  }
  if (publishedAt === null || publishedAt === '') return null;
  if (publishedAt !== undefined) return new Date(publishedAt);
  return existing?.publishedAt ?? null;
};

class BlogService {
  async createBlog(payload, admin, meta = {}) {
    const title = payload.title?.trim();
    const content = payload.content?.trim();
    const categoryId = parseInt(payload.categoryId, 10);

    if (!title) {
      throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!content) {
      throw new AppError('Content is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!categoryId || Number.isNaN(categoryId)) {
      throw new AppError('Category is required', HTTP_STATUS.BAD_REQUEST);
    }

    const category = await categoryRepo.findById(categoryId);
    if (!category) {
      throw new AppError('Blog category not found', HTTP_STATUS.BAD_REQUEST);
    }

    const status = payload.status || BLOG_STATUS.DRAFT;
    if (!Object.values(BLOG_STATUS).includes(status)) {
      throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
    }

    const baseSlug = payload.slug?.trim()
      ? slugify(payload.slug)
      : slugify(title);
    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      blogRepo.slugExists(candidate)
    );

    const publishedAt = resolvePublishedAt(status, payload.publishedAt);
    const tagNames =
      parseJsonArray(payload.tags ?? payload.tagNames, 'tags') ?? [];

    const data = {
      title,
      slug,
      content,
      categoryId,
      excerpt: payload.excerpt ?? null,
      coverImage: payload.coverImage ?? null,
      bannerImage: payload.bannerImage ?? null,
      galleryImages:
        parseJsonArray(payload.galleryImages, 'galleryImages') ?? [],
      authorId: payload.authorId || admin?.id || null,
      readingTime: calculateReadingTime(content),
      status,
      isFeatured: Boolean(payload.isFeatured),
      allowComments:
        payload.allowComments === undefined
          ? true
          : parseBoolean(payload.allowComments),
      publishedAt,
      displayOrder: payload.displayOrder ?? 0,
      seoTitle: payload.seoTitle ?? null,
      seoDescription: payload.seoDescription ?? null,
      seoKeywords: payload.seoKeywords ?? null,
      canonicalUrl: payload.canonicalUrl ?? null,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    };

    const transaction = await sequelize.transaction();
    try {
      const created = await blogRepo.create(data, { transaction });
      await blogRepo.syncTags(created, tagNames, transaction);
      await transaction.commit();

      const blog = await blogRepo.findByIdWithRelations(created.id);

      const action =
        status === BLOG_STATUS.PUBLISHED
          ? 'blog.published'
          : status === BLOG_STATUS.SCHEDULED
            ? 'blog.scheduled'
            : 'blog.created';

      await logActivity({
        adminId: admin?.id,
        action,
        entityType: 'Blog',
        entityId: created.id,
        details: { title: created.title, slug: created.slug, status },
        ipAddress: meta.ip,
      });

      logger.info(`Created Blog #${created.id}: ${created.title}`);
      if (status === BLOG_STATUS.PUBLISHED) {
        logger.info(`Blog Published #${created.id}: ${created.title}`);
      }
      if (status === BLOG_STATUS.SCHEDULED) {
        logger.info(`Blog Scheduled #${created.id}: ${created.title}`);
      }

      return formatBlog(blog);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateBlog(id, payload, admin, meta = {}) {
    const blog = await blogRepo.findById(id);
    if (!blog) {
      throw new AppError('Blog not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};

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
      updates.readingTime = calculateReadingTime(updates.content);
    }

    if (payload.categoryId !== undefined) {
      const categoryId = parseInt(payload.categoryId, 10);
      if (!categoryId || Number.isNaN(categoryId)) {
        throw new AppError('Category is required', HTTP_STATUS.BAD_REQUEST);
      }
      const category = await categoryRepo.findById(categoryId);
      if (!category) {
        throw new AppError('Blog category not found', HTTP_STATUS.BAD_REQUEST);
      }
      updates.categoryId = categoryId;
    }

    if (payload.slug !== undefined || payload.title !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.title ?? blog.title);
      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        blogRepo.slugExists(candidate, blog.id)
      );
    }

    const simpleFields = [
      'excerpt',
      'coverImage',
      'bannerImage',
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

    if (payload.galleryImages !== undefined) {
      updates.galleryImages =
        parseJsonArray(payload.galleryImages, 'galleryImages') ?? [];
    }
    if (payload.authorId !== undefined) {
      updates.authorId = payload.authorId || null;
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }
    if (payload.isFeatured !== undefined) {
      updates.isFeatured = parseBoolean(payload.isFeatured);
    }
    if (payload.allowComments !== undefined) {
      updates.allowComments = parseBoolean(payload.allowComments);
    }

    const nextStatus =
      payload.status !== undefined ? payload.status : blog.status;
    if (payload.status !== undefined) {
      if (!Object.values(BLOG_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    if (
      payload.status !== undefined ||
      payload.publishedAt !== undefined
    ) {
      updates.publishedAt = resolvePublishedAt(
        nextStatus,
        payload.publishedAt !== undefined
          ? payload.publishedAt
          : blog.publishedAt,
        blog
      );
    }

    updates.updatedBy = admin?.id ?? null;

    const transaction = await sequelize.transaction();
    try {
      await blog.update(updates, { transaction });
      if (payload.tags !== undefined || payload.tagNames !== undefined) {
        const tagNames =
          parseJsonArray(payload.tags ?? payload.tagNames, 'tags') ?? [];
        await blogRepo.syncTags(blog, tagNames, transaction);
      }
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const refreshed = await blogRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'blog.updated',
      entityType: 'Blog',
      entityId: id,
      details: { title: refreshed.title, fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    logger.info(`Updated Blog #${id}: ${refreshed.title}`);
    return formatBlog(refreshed);
  }

  async deleteBlog(id, admin, meta = {}) {
    const blog = await blogRepo.findById(id);
    if (!blog) {
      throw new AppError('Blog not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatBlog(blog);
    await blog.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'blog.deleted',
      entityType: 'Blog',
      entityId: id,
      details: { title: snapshot.title, slug: snapshot.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Deleted Blog #${id}: ${snapshot.title}`);
    return snapshot;
  }

  async getBlogById(id) {
    const blog = await blogRepo.findByIdWithRelations(id);
    if (!blog) {
      throw new AppError('Blog not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatBlog(blog);
  }

  async getBlogs(query = {}) {
    const result = await blogRepo.search(query);
    return {
      blogs: result.rows.map(formatBlog),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicBlogs(query = {}) {
    return this.getBlogs({
      ...query,
      publicOnly: true,
      sort: query.sort || 'newest',
    });
  }

  async getBlogBySlug(slug) {
    await blogRepo.promoteDueScheduled();

    const blog = await blogRepo.findBySlug(slug);
    if (!blog) {
      throw new AppError('Blog not found', HTTP_STATUS.NOT_FOUND);
    }

    const now = Date.now();
    const isVisible =
      blog.status === BLOG_STATUS.PUBLISHED ||
      (blog.status === BLOG_STATUS.SCHEDULED &&
        blog.publishedAt &&
        new Date(blog.publishedAt).getTime() <= now);

    if (!isVisible) {
      throw new AppError('Blog not found', HTTP_STATUS.NOT_FOUND);
    }

    if (
      blog.status === BLOG_STATUS.SCHEDULED &&
      blog.publishedAt &&
      new Date(blog.publishedAt).getTime() <= now
    ) {
      await blog.update({ status: BLOG_STATUS.PUBLISHED });
    }

    await blogRepo.incrementViewCount(blog.id);
    await blog.reload();
    const withRelations = await blogRepo.findByIdWithRelations(blog.id);
    const related = await blogRepo.findRelated(withRelations, { limit: 4 });

    return {
      ...formatBlog(withRelations),
      relatedBlogs: related.map(formatBlog),
    };
  }

  async changeStatus(id, status, admin, meta = {}, publishedAt) {
    if (!Object.values(BLOG_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(BLOG_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const blog = await blogRepo.findById(id);
    if (!blog) {
      throw new AppError('Blog not found', HTTP_STATUS.NOT_FOUND);
    }

    const nextPublishedAt = resolvePublishedAt(status, publishedAt, blog);
    await blog.update({
      status,
      publishedAt: nextPublishedAt,
      updatedBy: admin?.id ?? null,
    });

    const refreshed = await blogRepo.findByIdWithRelations(id);

    const action =
      status === BLOG_STATUS.PUBLISHED
        ? 'blog.published'
        : status === BLOG_STATUS.SCHEDULED
          ? 'blog.scheduled'
          : 'blog.status_changed';

    await logActivity({
      adminId: admin?.id,
      action,
      entityType: 'Blog',
      entityId: id,
      details: { status, publishedAt: nextPublishedAt },
      ipAddress: meta.ip,
    });

    if (status === BLOG_STATUS.PUBLISHED) {
      logger.info(`Blog Published #${id}: ${refreshed.title}`);
    } else if (status === BLOG_STATUS.SCHEDULED) {
      logger.info(`Blog Scheduled #${id}: ${refreshed.title}`);
    } else {
      logger.info(`Blog #${id} status → ${status}`);
    }

    return formatBlog(refreshed);
  }

  async toggleFeatured(id, isFeatured, admin, meta = {}) {
    const blog = await blogRepo.findById(id);
    if (!blog) {
      throw new AppError('Blog not found', HTTP_STATUS.NOT_FOUND);
    }

    const nextValue =
      isFeatured === undefined || isFeatured === null
        ? !blog.isFeatured
        : parseBoolean(isFeatured);

    await blog.update({
      isFeatured: nextValue,
      updatedBy: admin?.id ?? null,
    });

    const refreshed = await blogRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'blog.featured',
      entityType: 'Blog',
      entityId: id,
      details: { isFeatured: nextValue },
      ipAddress: meta.ip,
    });

    logger.info(`Blog Featured #${id}: ${refreshed.title} → ${nextValue}`);
    return formatBlog(refreshed);
  }
}

export default new BlogService();
