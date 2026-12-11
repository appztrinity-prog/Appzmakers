import sequelize from '../config/database.js';
import ProductRepository from '../repositories/ProductRepository.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  PRODUCT_STATUS,
} from '../constants/index.js';
import logger from '../utils/logger.js';
import {
  sanitizeShortDescription,
  sanitizeDescription,
} from '../validators/textValidators.js';

const productRepo = new ProductRepository();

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

const formatProduct = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

class ProductService {
  async createProduct(payload, admin, meta = {}) {
    const title = payload.title?.trim();
    const description = payload.description?.trim();
    const category = (payload.category?.trim() || 'General');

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
      productRepo.slugExists(candidate)
    );

    const data = {
      title,
      slug,
      description: sanitizeDescription(description),
      category,
      shortDescription: sanitizeShortDescription(payload.shortDescription),
      logo: payload.logo ?? null,
      thumbnail: payload.thumbnail ?? null,
      bannerImage: payload.bannerImage ?? null,
      galleryImages: parseJsonArray(payload.galleryImages, 'galleryImages') ?? [],
      clients: parseJsonArray(payload.clients, 'clients') ?? [],
      relatedServices:
        parseJsonArray(payload.relatedServices, 'relatedServices') ?? [],
      technologies: parseJsonArray(payload.technologies, 'technologies') ?? [],
      features: parseJsonArray(payload.features, 'features') ?? [],
      platforms: parseJsonArray(payload.platforms, 'platforms') ?? [],
      liveDemoUrl: payload.liveDemoUrl ?? null,
      githubUrl: payload.githubUrl ?? null,
      documentationUrl: payload.documentationUrl ?? null,
      videoUrl:
        payload.videoUrl ??
        payload.video_url ??
        payload.youtubeUrl ??
        payload.youtube_url ??
        null,
      displayOrder: payload.displayOrder ?? 0,
      isFeatured: Boolean(payload.isFeatured),
      status: payload.status || PRODUCT_STATUS.DRAFT,
      seoTitle: payload.seoTitle ?? null,
      seoDescription: payload.seoDescription ?? null,
      seoKeywords: payload.seoKeywords ?? null,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    };

    if (
      data.status &&
      !Object.values(PRODUCT_STATUS).includes(data.status)
    ) {
      throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
    }

    const product = await productRepo.create(data);

    await logActivity({
      adminId: admin?.id,
      action: 'product.created',
      entityType: 'Product',
      entityId: product.id,
      details: { title: product.title, slug: product.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Created Product #${product.id}: ${product.title}`);
    return formatProduct(product);
  }

  async updateProduct(id, payload, admin, meta = {}) {
    const product = await productRepo.findById(id);
    if (!product) {
      throw new AppError('Product not found', HTTP_STATUS.NOT_FOUND);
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

    if (payload.category !== undefined) {
      updates.category = String(payload.category || '').trim() || 'General';
    }

    if (payload.slug !== undefined || payload.title !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.title ?? product.title);

      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        productRepo.slugExists(candidate, product.id)
      );
    }

    const simpleFields = [
      'logo',
      'thumbnail',
      'bannerImage',
      'liveDemoUrl',
      'githubUrl',
      'documentationUrl',
      'videoUrl',
      'seoTitle',
      'seoDescription',
      'seoKeywords',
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

    if (payload.shortDescription !== undefined) {
      updates.shortDescription = sanitizeShortDescription(payload.shortDescription);
    }

    if (payload.galleryImages !== undefined) {
      updates.galleryImages =
        parseJsonArray(payload.galleryImages, 'galleryImages') ?? [];
    }
    if (payload.clients !== undefined) {
      updates.clients = parseJsonArray(payload.clients, 'clients') ?? [];
    }
    if (payload.relatedServices !== undefined) {
      updates.relatedServices =
        parseJsonArray(payload.relatedServices, 'relatedServices') ?? [];
    }
    if (payload.technologies !== undefined) {
      updates.technologies =
        parseJsonArray(payload.technologies, 'technologies') ?? [];
    }
    if (payload.features !== undefined) {
      updates.features = parseJsonArray(payload.features, 'features') ?? [];
    }
    if (payload.platforms !== undefined) {
      updates.platforms = parseJsonArray(payload.platforms, 'platforms') ?? [];
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }
    if (payload.isFeatured !== undefined) {
      updates.isFeatured = parseBoolean(payload.isFeatured);
    }
    if (payload.status !== undefined) {
      if (!Object.values(PRODUCT_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    updates.updatedBy = admin?.id ?? null;

    await product.update(updates);
    await product.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'product.updated',
      entityType: 'Product',
      entityId: product.id,
      details: { title: product.title, fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    logger.info(`Updated Product #${product.id}: ${product.title}`);
    return formatProduct(product);
  }

  async deleteProduct(id, admin, meta = {}) {
    const product = await productRepo.findById(id);
    if (!product) {
      throw new AppError('Product not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatProduct(product);
    await product.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'product.deleted',
      entityType: 'Product',
      entityId: id,
      details: { title: snapshot.title, slug: snapshot.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Deleted Product #${id}: ${snapshot.title}`);
    return snapshot;
  }

  async getProductById(id) {
    const product = await productRepo.findById(id);
    if (!product) {
      throw new AppError('Product not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatProduct(product);
  }

  async getProducts(query = {}) {
    const result = await productRepo.search(query);
    return {
      products: result.rows.map(formatProduct),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicProducts(query = {}) {
    return this.getProducts({
      ...query,
      status: PRODUCT_STATUS.PUBLISHED,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
    });
  }

  async getProductBySlug(slug) {
    const product = await productRepo.findBySlug(slug, {
      where: { status: PRODUCT_STATUS.PUBLISHED },
    });

    if (!product) {
      throw new AppError('Product not found', HTTP_STATUS.NOT_FOUND);
    }

    return formatProduct(product);
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(PRODUCT_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(PRODUCT_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const product = await productRepo.findById(id);
    if (!product) {
      throw new AppError('Product not found', HTTP_STATUS.NOT_FOUND);
    }

    await product.update({
      status,
      updatedBy: admin?.id ?? null,
    });
    await product.reload();

    const action =
      status === PRODUCT_STATUS.PUBLISHED
        ? 'product.published'
        : status === PRODUCT_STATUS.ARCHIVED
          ? 'product.archived'
          : 'product.status_changed';

    await logActivity({
      adminId: admin?.id,
      action,
      entityType: 'Product',
      entityId: product.id,
      details: { status },
      ipAddress: meta.ip,
    });

    if (status === PRODUCT_STATUS.PUBLISHED) {
      logger.info(`Product Published #${id}: ${product.title}`);
    } else {
      logger.info(`Product #${id} status → ${status}`);
    }

    return formatProduct(product);
  }

  async reorderProducts(items, admin, meta = {}) {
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
      await productRepo.reorder(normalized, transaction);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    await logActivity({
      adminId: admin?.id,
      action: 'product.reordered',
      entityType: 'Product',
      entityId: null,
      details: { items: normalized },
      ipAddress: meta.ip,
    });

    logger.info(`Reordered ${normalized.length} products`);

    const { products } = await this.getProducts({
      limit: 100,
      sort: 'display_order',
      order: 'ASC',
    });

    return products;
  }
}

export default new ProductService();
