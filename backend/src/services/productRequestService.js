import sequelize from '../config/database.js';
import ProductRequestRepository from '../repositories/ProductRequestRepository.js';
import ProductRepository from '../repositories/ProductRepository.js';
import DashboardNotificationRepository from '../repositories/DashboardNotificationRepository.js';
import emailOtpService from './emailOtpService.js';
import { logActivity } from './activityLogService.js';
import {
  sendProductRequestConfirmationEmail,
  sendProductRequestAdminNotificationEmail,
} from './emailService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  PRODUCT_REQUEST_TYPE,
  PRODUCT_REQUEST_STATUS,
  PRODUCT_STATUS,
  NOTIFICATION_TYPE,
} from '../constants/index.js';
import { env } from '../config/env.js';
import { getModels } from '../database/models/index.js';
import logger from '../utils/logger.js';

const getNotifyAdminEmail = async () => {
  try {
    const { WebsiteSetting } = getModels();
    const settings = await WebsiteSetting.findOne();
    if (settings?.contactEmail) return settings.contactEmail;
  } catch {
    /* ignore */
  }
  const from = env.smtp.from || '';
  const match = from.match(/<([^>]+)>/);
  return match?.[1] || env.smtp.user || null;
};

const requestRepo = new ProductRequestRepository();
const productRepo = new ProductRepository();
const notificationRepo = new DashboardNotificationRepository();

const stripHtml = (value = '') =>
  String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim();

const sanitizeText = (value, maxLen = 5000) =>
  stripHtml(value).slice(0, maxLen);

const formatRecord = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const buildRequestNumber = (type, year, sequence) => {
  const prefix = type === PRODUCT_REQUEST_TYPE.BOOK_DEMO ? 'DEMO' : 'ORD';
  return `${prefix}-${year}-${String(sequence).padStart(6, '0')}`;
};

const requestTypeLabel = (type) =>
  type === PRODUCT_REQUEST_TYPE.BOOK_DEMO ? 'Book Demo' : 'Order Product';

class ProductRequestService {
  async submitRequest(payload, meta = {}) {
    const requestType = payload.requestType || payload.type;
    if (!Object.values(PRODUCT_REQUEST_TYPE).includes(requestType)) {
      throw new AppError('Invalid request type', HTTP_STATUS.BAD_REQUEST);
    }

    const fullName = sanitizeText(payload.fullName, 150);
    const email = String(payload.email || '')
      .trim()
      .toLowerCase();
    const phone = sanitizeText(payload.phone, 30);
    const companyDetails = sanitizeText(
      payload.companyDetails || payload.company_details,
      5000
    );
    const address = sanitizeText(payload.address, 5000);
    const country = sanitizeText(payload.country, 100);
    const productId = parseInt(payload.productId || payload.product_id, 10);

    if (!fullName) {
      throw new AppError('Name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!email) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!phone) {
      throw new AppError('Contact number is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!companyDetails || companyDetails.length < 2) {
      throw new AppError('Company details are required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!address || address.length < 5) {
      throw new AppError('Address is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!productId || Number.isNaN(productId)) {
      throw new AppError('Product is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!country || country.length < 2) {
      throw new AppError('Country is required', HTTP_STATUS.BAD_REQUEST);
    }

    await emailOtpService.assertVerifiedEmail({
      email,
      purpose: requestType,
      emailVerificationToken: payload.emailVerificationToken,
    });

    const product = await productRepo.findById(productId);
    if (!product || product.status !== PRODUCT_STATUS.PUBLISHED) {
      throw new AppError('Product not found', HTTP_STATUS.NOT_FOUND);
    }

    const year = new Date().getFullYear();
    const prefix =
      requestType === PRODUCT_REQUEST_TYPE.BOOK_DEMO ? 'DEMO-' : 'ORD-';

    let created;
    await sequelize.transaction(async (transaction) => {
      const sequence = await requestRepo.getNextSequenceForYear(
        year,
        prefix,
        transaction
      );
      const requestNumber = buildRequestNumber(requestType, year, sequence);

      created = await requestRepo.create(
        {
          requestNumber,
          requestType,
          productId,
          country,
          fullName,
          email,
          phone,
          companyDetails,
          address,
          emailVerified: true,
          status: PRODUCT_REQUEST_STATUS.SUBMITTED,
        },
        { transaction }
      );
    });

    const withRelations = await requestRepo.findByIdWithRelations(created.id);

    const formatted = formatRecord(withRelations);
    sendProductRequestConfirmationEmail(formatted).catch((err) =>
      logger.warn('Product request confirmation email failed:', err.message)
    );
    getNotifyAdminEmail()
      .then((adminEmail) =>
        sendProductRequestAdminNotificationEmail(formatted, adminEmail)
      )
      .catch((err) =>
        logger.warn('Product request admin notification failed:', err.message)
      );

    await notificationRepo.createNotification({
      type: NOTIFICATION_TYPE.PRODUCT_REQUEST,
      title: `${requestTypeLabel(requestType)} — ${withRelations.requestNumber}`,
      message: `${fullName} submitted ${requestTypeLabel(requestType).toLowerCase()} for ${withRelations.product?.title || withRelations.product?.name || 'product'}.`,
      entityType: 'ProductRequest',
      entityId: withRelations.id,
      isRead: false,
    });

    await logActivity({
      adminId: null,
      action: 'product_request.submitted',
      entityType: 'ProductRequest',
      entityId: withRelations.id,
      details: `${requestTypeLabel(requestType)} ${withRelations.requestNumber}`,
      ipAddress: meta.ip,
    });

    return {
      requestNumber: withRelations.requestNumber,
      requestType: withRelations.requestType,
      status: withRelations.status,
      fullName: withRelations.fullName,
      email: withRelations.email,
      product: withRelations.product
        ? {
            id: withRelations.product.id,
            name: withRelations.product.title || withRelations.product.name,
            title: withRelations.product.title || withRelations.product.name,
          }
        : null,
      createdAt: withRelations.createdAt,
    };
  }

  async getRequests(query = {}) {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);

    const result = await requestRepo.search({
      search: query.search,
      status: query.status,
      requestType: query.requestType || query.type,
      productId: query.productId,
      page,
      limit,
      sort: query.sort,
    });

    return {
      requests: result.rows.map(formatRecord),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getRequestById(id) {
    const record = await requestRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Product request not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatRecord(record);
  }

  async changeStatus(id, status, user, meta = {}) {
    if (!Object.values(PRODUCT_REQUEST_STATUS).includes(status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }

    const record = await requestRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Product request not found', HTTP_STATUS.NOT_FOUND);
    }

    await record.update({ status });

    await logActivity({
      adminId: user?.id ?? null,
      action: 'product_request.status_changed',
      entityType: 'ProductRequest',
      entityId: record.id,
      details: `Status → ${status}`,
      ipAddress: meta.ip,
    });

    return formatRecord(await requestRepo.findByIdWithRelations(id));
  }

  async deleteRequest(id, user, meta = {}) {
    const record = await requestRepo.findById(id);
    if (!record) {
      throw new AppError('Product request not found', HTTP_STATUS.NOT_FOUND);
    }

    await record.destroy();

    await logActivity({
      adminId: user?.id ?? null,
      action: 'product_request.deleted',
      entityType: 'ProductRequest',
      entityId: id,
      ipAddress: meta.ip,
    });

    return { id: Number(id) };
  }
}

export default new ProductRequestService();
