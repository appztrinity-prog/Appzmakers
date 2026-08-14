import sequelize from '../config/database.js';
import ContactEnquiryRepository from '../repositories/ContactEnquiryRepository.js';
import uploadService from './uploadService.js';
import { logActivity } from './activityLogService.js';
import {
  sendEnquiryConfirmationEmail,
  sendEnquiryAdminNotificationEmail,
  sendEnquiryReplyEmail,
} from './emailService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { getModels } from '../database/models/index.js';
import { env } from '../config/env.js';
import {
  HTTP_STATUS,
  ENQUIRY_STATUS,
  ENQUIRY_PRIORITY,
  ENQUIRY_SOURCE,
  PREFERRED_CONTACT_METHOD,
} from '../constants/index.js';
import logger from '../utils/logger.js';

const enquiryRepo = new ContactEnquiryRepository();

const stripHtml = (value = '') =>
  String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim();

const sanitizeText = (value, maxLen = 5000) =>
  stripHtml(value).slice(0, maxLen);

const formatEnquiry = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const formatPublicStatus = (record) => {
  const data = formatEnquiry(record);
  return {
    enquiryNumber: data.enquiryNumber,
    status: data.status,
    subject: data.subject,
    fullName: data.fullName,
    createdAt: data.createdAt,
    repliedAt: data.repliedAt,
    resolvedAt: data.resolvedAt,
  };
};

const buildEnquiryNumber = (year, sequence) =>
  `ENQ-${year}-${String(sequence).padStart(6, '0')}`;

const csvEscape = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
};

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

class ContactEnquiryService {
  async submitEnquiry(payload, file = null, meta = {}) {
    const fullName = sanitizeText(payload.fullName, 150);
    const email = String(payload.email || '')
      .trim()
      .toLowerCase();
    const subject = sanitizeText(payload.subject, 255);
    const message = sanitizeText(payload.message, 10000);

    if (!fullName) {
      throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!email) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!subject) {
      throw new AppError('Subject is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!message || message.length < 5) {
      throw new AppError(
        'Message is required (min 5 characters)',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const duplicate = await enquiryRepo.findRecentDuplicate({
      email,
      subject,
      message,
      withinMinutes: 30,
    });
    if (duplicate) {
      throw new AppError(
        'Duplicate enquiry detected. Please wait before submitting again.',
        HTTP_STATUS.CONFLICT
      );
    }

    if (
      payload.priority &&
      !Object.values(ENQUIRY_PRIORITY).includes(payload.priority)
    ) {
      throw new AppError('Invalid priority', HTTP_STATUS.BAD_REQUEST);
    }
    if (
      payload.source &&
      !Object.values(ENQUIRY_SOURCE).includes(payload.source)
    ) {
      throw new AppError('Invalid source', HTTP_STATUS.BAD_REQUEST);
    }
    if (
      payload.preferredContactMethod &&
      !Object.values(PREFERRED_CONTACT_METHOD).includes(
        payload.preferredContactMethod
      )
    ) {
      throw new AppError(
        'Invalid preferred contact method',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    let attachmentUrl = payload.attachmentUrl
      ? sanitizeText(payload.attachmentUrl, 500)
      : null;

    if (file) {
      const uploaded = await uploadService.uploadEnquiryAttachment(file, {
        prefix: 'enquiry',
      });
      attachmentUrl = uploaded.url;
    }

    if (payload.serviceId) {
      const { Service } = getModels();
      const service = await Service.findByPk(payload.serviceId);
      if (!service) {
        throw new AppError('Service not found', HTTP_STATUS.BAD_REQUEST);
      }
    }

    const transaction = await sequelize.transaction();
    let createdId;

    try {
      const year = new Date().getFullYear();
      const sequence = await enquiryRepo.getNextSequenceForYear(
        year,
        transaction
      );
      const enquiryNumber = buildEnquiryNumber(year, sequence);

      const created = await enquiryRepo.create(
        {
          enquiryNumber,
          fullName,
          companyName: sanitizeText(payload.companyName || '', 150) || null,
          email,
          phone: sanitizeText(payload.phone || '', 30) || null,
          country: sanitizeText(payload.country || '', 100) || null,
          subject,
          serviceId: payload.serviceId || null,
          message,
          attachmentUrl,
          preferredContactMethod:
            payload.preferredContactMethod || PREFERRED_CONTACT_METHOD.EMAIL,
          source: payload.source || ENQUIRY_SOURCE.WEBSITE,
          priority: payload.priority || ENQUIRY_PRIORITY.MEDIUM,
          status: ENQUIRY_STATUS.NEW,
          ipAddress: meta.ip || null,
          userAgent: meta.userAgent
            ? String(meta.userAgent).slice(0, 500)
            : null,
        },
        { transaction }
      );

      createdId = created.id;
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const record = await enquiryRepo.findByIdWithRelations(createdId);
    const formatted = formatEnquiry(record);

    await logActivity({
      adminId: null,
      action: 'contact_enquiry.submitted',
      entityType: 'ContactEnquiry',
      entityId: createdId,
      details: {
        enquiryNumber: formatted.enquiryNumber,
        email: formatted.email,
        subject: formatted.subject,
      },
      ipAddress: meta.ip,
    });

    logger.info(
      `Enquiry Submitted #${createdId}: ${formatted.enquiryNumber}`
    );

    sendEnquiryConfirmationEmail(formatted).catch((err) =>
      logger.error('Enquiry confirmation email failed:', err.message)
    );

    getNotifyAdminEmail()
      .then((adminEmail) =>
        sendEnquiryAdminNotificationEmail(formatted, adminEmail)
      )
      .catch((err) =>
        logger.error('Enquiry admin notification failed:', err.message)
      );

    return formatted;
  }

  async getPublicStatus(enquiryNumber) {
    const record = await enquiryRepo.findByEnquiryNumber(enquiryNumber);
    if (!record) {
      throw new AppError('Enquiry not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatPublicStatus(record);
  }

  async getEnquiries(query = {}) {
    const result = await enquiryRepo.search(query);
    return {
      enquiries: result.rows.map(formatEnquiry),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getEnquiryById(id) {
    const record = await enquiryRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Enquiry not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatEnquiry(record);
  }

  async updateEnquiry(id, payload, admin, meta = {}) {
    const record = await enquiryRepo.findById(id);
    if (!record) {
      throw new AppError('Enquiry not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    const simple = [
      'companyName',
      'phone',
      'country',
      'attachmentUrl',
      'preferredContactMethod',
      'source',
      'priority',
      'adminReply',
    ];

    simple.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] =
          typeof payload[field] === 'string'
            ? sanitizeText(payload[field], 5000) || null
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
    if (payload.subject !== undefined) {
      updates.subject = sanitizeText(payload.subject, 255);
      if (!updates.subject) {
        throw new AppError('Subject is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.message !== undefined) {
      updates.message = sanitizeText(payload.message, 10000);
      if (!updates.message) {
        throw new AppError('Message is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.serviceId !== undefined) {
      updates.serviceId = payload.serviceId || null;
    }
    if (payload.status !== undefined) {
      if (!Object.values(ENQUIRY_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
      if (
        [ENQUIRY_STATUS.RESOLVED, ENQUIRY_STATUS.CLOSED].includes(
          payload.status
        ) &&
        !record.resolvedAt
      ) {
        updates.resolvedAt = new Date();
      }
    }
    if (payload.assignedTo !== undefined) {
      updates.assignedTo = payload.assignedTo || null;
    }

    await record.update(updates);
    const refreshed = await enquiryRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'contact_enquiry.updated',
      entityType: 'ContactEnquiry',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatEnquiry(refreshed);
  }

  async deleteEnquiry(id, admin, meta = {}) {
    const record = await enquiryRepo.findById(id);
    if (!record) {
      throw new AppError('Enquiry not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatEnquiry(record);
    await record.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'contact_enquiry.deleted',
      entityType: 'ContactEnquiry',
      entityId: id,
      details: {
        enquiryNumber: snapshot.enquiryNumber,
        email: snapshot.email,
      },
      ipAddress: meta.ip,
    });

    logger.info(`Enquiry Deleted #${id}: ${snapshot.enquiryNumber}`);
    return snapshot;
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(ENQUIRY_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(ENQUIRY_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const record = await enquiryRepo.findById(id);
    if (!record) {
      throw new AppError('Enquiry not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = { status };
    if (
      [ENQUIRY_STATUS.RESOLVED, ENQUIRY_STATUS.CLOSED].includes(status) &&
      !record.resolvedAt
    ) {
      updates.resolvedAt = new Date();
    }
    if (status === ENQUIRY_STATUS.OPEN && record.status === ENQUIRY_STATUS.NEW) {
      // opening a new ticket
    }

    await record.update(updates);
    const refreshed = await enquiryRepo.findByIdWithRelations(id);
    const formatted = formatEnquiry(refreshed);

    await logActivity({
      adminId: admin?.id,
      action: 'contact_enquiry.status_changed',
      entityType: 'ContactEnquiry',
      entityId: id,
      details: { status, previousStatus: record.status },
      ipAddress: meta.ip,
    });

    logger.info(
      `Status Changed #${id}: ${formatted.enquiryNumber} → ${status}`
    );

    if (status === ENQUIRY_STATUS.RESOLVED) {
      logger.info(`Enquiry Resolved #${id}: ${formatted.enquiryNumber}`);
      await logActivity({
        adminId: admin?.id,
        action: 'contact_enquiry.resolved',
        entityType: 'ContactEnquiry',
        entityId: id,
        details: { enquiryNumber: formatted.enquiryNumber },
        ipAddress: meta.ip,
      });
    }

    return formatted;
  }

  async assignEnquiry(id, assignedTo, admin, meta = {}) {
    const record = await enquiryRepo.findById(id);
    if (!record) {
      throw new AppError('Enquiry not found', HTTP_STATUS.NOT_FOUND);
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

    const updates = {
      assignedTo: assignedTo || null,
    };
    if (
      assignedTo &&
      (record.status === ENQUIRY_STATUS.NEW ||
        record.status === ENQUIRY_STATUS.OPEN)
    ) {
      updates.status = ENQUIRY_STATUS.IN_PROGRESS;
    }

    await record.update(updates);
    const refreshed = await enquiryRepo.findByIdWithRelations(id);
    const formatted = formatEnquiry(refreshed);

    await logActivity({
      adminId: admin?.id,
      action: 'contact_enquiry.assigned',
      entityType: 'ContactEnquiry',
      entityId: id,
      details: { assignedTo: assignedTo || null },
      ipAddress: meta.ip,
    });

    logger.info(
      `Enquiry Assigned #${id}: ${formatted.enquiryNumber} → ${assignedTo || 'unassigned'}`
    );

    return formatted;
  }

  async replyToEnquiry(id, replyMessage, admin, meta = {}) {
    const reply = sanitizeText(replyMessage, 10000);
    if (!reply) {
      throw new AppError('Reply message is required', HTTP_STATUS.BAD_REQUEST);
    }

    const record = await enquiryRepo.findById(id);
    if (!record) {
      throw new AppError('Enquiry not found', HTTP_STATUS.NOT_FOUND);
    }

    await record.update({
      adminReply: reply,
      repliedAt: new Date(),
      status:
        record.status === ENQUIRY_STATUS.RESOLVED ||
        record.status === ENQUIRY_STATUS.CLOSED ||
        record.status === ENQUIRY_STATUS.ARCHIVED
          ? record.status
          : ENQUIRY_STATUS.WAITING_FOR_CUSTOMER,
      assignedTo: record.assignedTo || admin?.id || null,
    });

    const refreshed = await enquiryRepo.findByIdWithRelations(id);
    const formatted = formatEnquiry(refreshed);

    await logActivity({
      adminId: admin?.id,
      action: 'contact_enquiry.replied',
      entityType: 'ContactEnquiry',
      entityId: id,
      details: { enquiryNumber: formatted.enquiryNumber },
      ipAddress: meta.ip,
    });

    logger.info(`Enquiry Replied #${id}: ${formatted.enquiryNumber}`);

    sendEnquiryReplyEmail(formatted).catch((err) =>
      logger.error('Enquiry reply email failed:', err.message)
    );

    return formatted;
  }

  async getAnalytics() {
    return enquiryRepo.getAnalytics();
  }

  async exportEnquiries(query = {}) {
    const rows = await enquiryRepo.findAllForExport(query);
    const headers = [
      'enquiryNumber',
      'fullName',
      'companyName',
      'email',
      'phone',
      'country',
      'subject',
      'status',
      'priority',
      'source',
      'assignedTo',
      'createdAt',
      'repliedAt',
      'resolvedAt',
    ];

    const lines = [headers.join(',')];
    rows.forEach((row) => {
      const data = formatEnquiry(row);
      lines.push(
        [
          data.enquiryNumber,
          data.fullName,
          data.companyName,
          data.email,
          data.phone,
          data.country,
          data.subject,
          data.status,
          data.priority,
          data.source,
          data.assignee?.fullName || data.assignedTo,
          data.createdAt,
          data.repliedAt,
          data.resolvedAt,
        ]
          .map(csvEscape)
          .join(',')
      );
    });

    return {
      filename: `contact-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
      content: lines.join('\n'),
      count: rows.length,
    };
  }
}

export default new ContactEnquiryService();
