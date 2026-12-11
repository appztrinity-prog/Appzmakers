import sequelize from '../config/database.js';
import QuotationRepository from '../repositories/QuotationRepository.js';
import uploadService from './uploadService.js';
import { logActivity } from './activityLogService.js';
import {
  sendQuotationConfirmationEmail,
  sendQuotationAdminNotificationEmail,
  sendQuotationAdminEmail,
} from './emailService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { env } from '../config/env.js';
import { getModels } from '../database/models/index.js';
import {
  HTTP_STATUS,
  QUOTATION_STATUS,
  QUOTATION_PRIORITY,
  PROJECT_CATEGORY,
  PREFERRED_CONTACT_METHOD,
} from '../constants/index.js';
import logger from '../utils/logger.js';

const quotationRepo = new QuotationRepository();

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

const stripHtml = (value = '') =>
  String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim();

const sanitizeText = (value, maxLen = 5000) =>
  stripHtml(value).slice(0, maxLen);

const parseNullableNumber = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const num = Number(value);
  if (Number.isNaN(num)) {
    throw new AppError('Invalid numeric value', HTTP_STATUS.BAD_REQUEST);
  }
  return num;
};

const formatQuotation = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const formatPublicStatus = (record) => {
  const data = formatQuotation(record);
  return {
    quotationNumber: data.quotationNumber,
    status: data.status,
    projectTitle: data.projectTitle,
    projectCategory: data.projectCategory,
    fullName: data.fullName,
    createdAt: data.createdAt,
    lastContactDate: data.lastContactDate,
  };
};

const buildQuotationNumber = (year, sequence) =>
  `QT-${year}-${String(sequence).padStart(6, '0')}`;

const normalizePhoneForWhatsApp = (phone) => {
  if (!phone) return null;
  return String(phone).replace(/[^\d]/g, '');
};

const csvEscape = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
};

class QuotationService {
  async submitQuotation(payload, file = null, meta = {}) {
    const fullName = sanitizeText(payload.fullName, 150);
    const email = String(payload.email || '')
      .trim()
      .toLowerCase();
    const phone = sanitizeText(payload.phone, 30);
    const projectTitle = sanitizeText(payload.projectTitle, 255);
    const projectDescription = sanitizeText(payload.projectDescription, 20000);
    const preferredContactMethod =
      payload.preferredContactMethod || PREFERRED_CONTACT_METHOD.EMAIL;

    if (!fullName) {
      throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!email) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!phone) {
      throw new AppError('Phone is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!projectTitle) {
      throw new AppError('Project title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!projectDescription || projectDescription.length < 10) {
      throw new AppError(
        'Project description is required (min 10 characters)',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (
      !Object.values(PREFERRED_CONTACT_METHOD).includes(preferredContactMethod)
    ) {
      throw new AppError(
        'Preferred contact method is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    if (
      payload.projectCategory &&
      !Object.values(PROJECT_CATEGORY).includes(payload.projectCategory)
    ) {
      throw new AppError('Invalid project category', HTTP_STATUS.BAD_REQUEST);
    }
    if (
      payload.priority &&
      !Object.values(QUOTATION_PRIORITY).includes(payload.priority)
    ) {
      throw new AppError('Invalid priority', HTTP_STATUS.BAD_REQUEST);
    }

    let srsDocument = payload.srsDocument
      ? sanitizeText(payload.srsDocument, 500)
      : null;

    if (file) {
      const uploaded = await uploadService.uploadSrs(file, {
        prefix: 'srs',
        folder: 'quotations',
      });
      srsDocument = uploaded.url;
    }

    const transaction = await sequelize.transaction();
    let createdId;

    try {
      const year = new Date().getFullYear();
      const sequence = await quotationRepo.getNextSequenceForYear(
        year,
        transaction
      );
      const quotationNumber = buildQuotationNumber(year, sequence);

      const created = await quotationRepo.create(
        {
          quotationNumber,
          fullName,
          companyName: sanitizeText(payload.companyName || '', 150) || null,
          email,
          phone,
          whatsappNumber:
            sanitizeText(payload.whatsappNumber || '', 30) || null,
          country: sanitizeText(payload.country || '', 100) || null,
          city: sanitizeText(payload.city || '', 100) || null,
          projectTitle,
          projectCategory: payload.projectCategory || null,
          budget: parseNullableNumber(payload.budget) ?? null,
          currency: sanitizeText(payload.currency || 'LKR', 10) || 'LKR',
          timeline: sanitizeText(payload.timeline || '', 100) || null,
          preferredContactMethod,
          projectDescription,
          additionalNotes:
            sanitizeText(payload.additionalNotes || '', 10000) || null,
          srsDocument,
          status: QUOTATION_STATUS.SUBMITTED,
          priority: payload.priority || QUOTATION_PRIORITY.MEDIUM,
        },
        { transaction }
      );

      createdId = created.id;
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const record = await quotationRepo.findByIdWithRelations(createdId);
    const formatted = formatQuotation(record);

    await logActivity({
      adminId: null,
      action: 'quotation.submitted',
      entityType: 'QuotationRequest',
      entityId: createdId,
      details: {
        quotationNumber: formatted.quotationNumber,
        email: formatted.email,
        projectTitle: formatted.projectTitle,
      },
      ipAddress: meta.ip,
    });

    logger.info(
      `Quotation Submitted #${createdId}: ${formatted.quotationNumber}`
    );

    sendQuotationConfirmationEmail(formatted).catch((err) =>
      logger.error('Quotation confirmation email failed:', err.message)
    );

    getNotifyAdminEmail()
      .then((adminEmail) =>
        sendQuotationAdminNotificationEmail(formatted, adminEmail)
      )
      .catch((err) =>
        logger.error('Quotation admin notification email failed:', err.message)
      );

    return formatted;
  }

  async getPublicStatus(quotationNumber) {
    const record = await quotationRepo.findByQuotationNumber(quotationNumber);
    if (!record) {
      throw new AppError('Quotation not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatPublicStatus(record);
  }

  async getQuotations(query = {}) {
    const result = await quotationRepo.search(query);
    return {
      quotations: result.rows.map(formatQuotation),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getQuotationById(id) {
    const record = await quotationRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Quotation not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatQuotation(record);
  }

  async updateQuotation(id, payload, admin, meta = {}) {
    const record = await quotationRepo.findById(id);
    if (!record) {
      throw new AppError('Quotation not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    const simple = [
      'companyName',
      'whatsappNumber',
      'country',
      'city',
      'timeline',
      'currency',
      'additionalNotes',
      'srsDocument',
      'adminNotes',
      'customerReply',
      'followUpDate',
      'preferredContactMethod',
      'projectCategory',
      'priority',
    ];

    simple.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] =
          typeof payload[field] === 'string'
            ? sanitizeText(payload[field], 10000) || null
            : payload[field];
      }
    });

    if (payload.fullName !== undefined) {
      updates.fullName = sanitizeText(payload.fullName, 150);
      if (!updates.fullName) {
        throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.email !== undefined) {
      updates.email = String(payload.email).trim().toLowerCase();
    }
    if (payload.phone !== undefined) {
      updates.phone = sanitizeText(payload.phone, 30);
      if (!updates.phone) {
        throw new AppError('Phone is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.projectTitle !== undefined) {
      updates.projectTitle = sanitizeText(payload.projectTitle, 255);
      if (!updates.projectTitle) {
        throw new AppError(
          'Project title is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }
    if (payload.projectDescription !== undefined) {
      updates.projectDescription = sanitizeText(
        payload.projectDescription,
        20000
      );
      if (!updates.projectDescription) {
        throw new AppError(
          'Project description is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }
    if (payload.budget !== undefined) {
      updates.budget = parseNullableNumber(payload.budget);
    }
    if (payload.estimatedCost !== undefined) {
      updates.estimatedCost = parseNullableNumber(payload.estimatedCost);
    }
    if (payload.assignedTo !== undefined) {
      updates.assignedTo = payload.assignedTo || null;
    }
    if (payload.status !== undefined) {
      if (!Object.values(QUOTATION_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    await record.update(updates);
    const refreshed = await quotationRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'quotation.updated',
      entityType: 'QuotationRequest',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatQuotation(refreshed);
  }

  async deleteQuotation(id, admin, meta = {}) {
    const record = await quotationRepo.findById(id);
    if (!record) {
      throw new AppError('Quotation not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatQuotation(record);
    await record.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'quotation.deleted',
      entityType: 'QuotationRequest',
      entityId: id,
      details: {
        quotationNumber: snapshot.quotationNumber,
        email: snapshot.email,
      },
      ipAddress: meta.ip,
    });

    logger.info(`Quotation Deleted #${id}: ${snapshot.quotationNumber}`);
    return snapshot;
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(QUOTATION_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(QUOTATION_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const record = await quotationRepo.findById(id);
    if (!record) {
      throw new AppError('Quotation not found', HTTP_STATUS.NOT_FOUND);
    }

    await record.update({ status });
    const refreshed = await quotationRepo.findByIdWithRelations(id);
    const formatted = formatQuotation(refreshed);

    await logActivity({
      adminId: admin?.id,
      action: 'quotation.status_changed',
      entityType: 'QuotationRequest',
      entityId: id,
      details: { status, previousStatus: record.status },
      ipAddress: meta.ip,
    });

    logger.info(
      `Status Changed #${id}: ${formatted.quotationNumber} → ${status}`
    );

    if (status === QUOTATION_STATUS.APPROVED) {
      logger.info(`Quotation Approved #${id}: ${formatted.quotationNumber}`);
      await logActivity({
        adminId: admin?.id,
        action: 'quotation.approved',
        entityType: 'QuotationRequest',
        entityId: id,
        details: { quotationNumber: formatted.quotationNumber },
        ipAddress: meta.ip,
      });
    }

    if (status === QUOTATION_STATUS.CLOSED) {
      logger.info(`Quotation Closed #${id}: ${formatted.quotationNumber}`);
      await logActivity({
        adminId: admin?.id,
        action: 'quotation.closed',
        entityType: 'QuotationRequest',
        entityId: id,
        details: { quotationNumber: formatted.quotationNumber },
        ipAddress: meta.ip,
      });
    }

    return formatted;
  }

  async changePriority(id, priority, admin, meta = {}) {
    if (!Object.values(QUOTATION_PRIORITY).includes(priority)) {
      throw new AppError(
        `Priority must be one of: ${Object.values(QUOTATION_PRIORITY).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const record = await quotationRepo.findById(id);
    if (!record) {
      throw new AppError('Quotation not found', HTTP_STATUS.NOT_FOUND);
    }

    await record.update({ priority });
    const refreshed = await quotationRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'quotation.priority_changed',
      entityType: 'QuotationRequest',
      entityId: id,
      details: { priority },
      ipAddress: meta.ip,
    });

    return formatQuotation(refreshed);
  }

  async assignQuotation(id, assignedTo, admin, meta = {}) {
    const record = await quotationRepo.findById(id);
    if (!record) {
      throw new AppError('Quotation not found', HTTP_STATUS.NOT_FOUND);
    }

    if (assignedTo) {
      const { Admin } = getModels();
      const assignee = await Admin.findByPk(assignedTo);
      if (!assignee || !assignee.isActive) {
        throw new AppError(
          'Assigned admin not found or inactive',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    const updates = { assignedTo: assignedTo || null };
    if (
      assignedTo &&
      record.status === QUOTATION_STATUS.SUBMITTED
    ) {
      updates.status = QUOTATION_STATUS.UNDER_REVIEW;
    }

    await record.update(updates);
    const refreshed = await quotationRepo.findByIdWithRelations(id);
    const formatted = formatQuotation(refreshed);

    await logActivity({
      adminId: admin?.id,
      action: 'quotation.assigned',
      entityType: 'QuotationRequest',
      entityId: id,
      details: { assignedTo: assignedTo || null },
      ipAddress: meta.ip,
    });

    logger.info(
      `Quotation Assigned #${id}: ${formatted.quotationNumber} → ${assignedTo || 'unassigned'}`
    );

    return formatted;
  }

  async sendEmail(id, { subject, message }, admin, meta = {}) {
    const emailSubject = sanitizeText(subject, 255);
    const emailMessage = sanitizeText(message, 20000);

    if (!emailSubject) {
      throw new AppError('Email subject is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!emailMessage) {
      throw new AppError('Email message is required', HTTP_STATUS.BAD_REQUEST);
    }

    const record = await quotationRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Quotation not found', HTTP_STATUS.NOT_FOUND);
    }

    const formatted = formatQuotation(record);
    const result = await sendQuotationAdminEmail({
      to: formatted.email,
      subject: emailSubject,
      message: emailMessage,
      quotation: formatted,
    });

    await record.update({
      emailSent: true,
      lastContactDate: new Date(),
      status:
        record.status === QUOTATION_STATUS.QUOTATION_PREPARED
          ? QUOTATION_STATUS.QUOTATION_SENT
          : record.status,
    });

    const refreshed = await quotationRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'quotation.email_sent',
      entityType: 'QuotationRequest',
      entityId: id,
      details: {
        quotationNumber: formatted.quotationNumber,
        subject: emailSubject,
        sent: result.sent,
      },
      ipAddress: meta.ip,
    });

    logger.info(`Email Sent #${id}: ${formatted.quotationNumber}`);

    return {
      quotation: formatQuotation(refreshed),
      emailSent: result.sent,
    };
  }

  async getWhatsAppLink(id, admin, meta = {}) {
    const record = await quotationRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Quotation not found', HTTP_STATUS.NOT_FOUND);
    }

    const data = formatQuotation(record);
    const phone = normalizePhoneForWhatsApp(
      data.whatsappNumber || data.phone
    );

    if (!phone) {
      throw new AppError(
        'Customer phone / WhatsApp number is missing',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const message = [
      `Hello ${data.fullName},`,
      '',
      `Regarding your quotation request ${data.quotationNumber}`,
      `Project: ${data.projectTitle}`,
      '',
      'This is AppZ Makers. We would like to discuss your project requirements.',
    ].join('\n');

    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    await record.update({
      whatsappSent: true,
      lastContactDate: new Date(),
    });

    await logActivity({
      adminId: admin?.id,
      action: 'quotation.whatsapp_link_generated',
      entityType: 'QuotationRequest',
      entityId: id,
      details: {
        quotationNumber: data.quotationNumber,
        phone,
      },
      ipAddress: meta.ip,
    });

    logger.info(
      `WhatsApp Link Generated #${id}: ${data.quotationNumber}`
    );

    return {
      whatsappUrl,
      phone,
      message,
      quotationNumber: data.quotationNumber,
    };
  }

  async getDashboard() {
    return quotationRepo.getDashboardStats();
  }

  async exportQuotations(query = {}) {
    const rows = await quotationRepo.findAllForExport(query);
    const headers = [
      'quotationNumber',
      'fullName',
      'companyName',
      'email',
      'phone',
      'projectTitle',
      'projectCategory',
      'budget',
      'currency',
      'status',
      'priority',
      'estimatedCost',
      'assignedTo',
      'createdAt',
      'lastContactDate',
    ];

    const lines = [headers.join(',')];
    rows.forEach((row) => {
      const data = formatQuotation(row);
      lines.push(
        [
          data.quotationNumber,
          data.fullName,
          data.companyName,
          data.email,
          data.phone,
          data.projectTitle,
          data.projectCategory,
          data.budget,
          data.currency,
          data.status,
          data.priority,
          data.estimatedCost,
          data.assignee?.fullName || data.assignedTo,
          data.createdAt,
          data.lastContactDate,
        ]
          .map(csvEscape)
          .join(',')
      );
    });

    return {
      filename: `quotations-${new Date().toISOString().slice(0, 10)}.csv`,
      content: lines.join('\n'),
      count: rows.length,
    };
  }
}

export default new QuotationService();
