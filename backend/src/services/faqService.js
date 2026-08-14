import FaqRepository from '../repositories/FaqRepository.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, FAQ_SECTION, FAQ_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const faqRepo = new FaqRepository();

const parseBoolean = (value) =>
  value === true || value === 'true' || value === 1 || value === '1';

const formatFaq = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

class FaqService {
  async createFaq(payload, admin, meta = {}) {
    const question = payload.question?.trim();
    const answer = payload.answer?.trim();
    const section = payload.section || FAQ_SECTION.HOME;
    const status = payload.status || FAQ_STATUS.DRAFT;

    if (!question) {
      throw new AppError('Question is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!answer || answer.length < 10) {
      throw new AppError(
        'Answer must be at least 10 characters',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!Object.values(FAQ_SECTION).includes(section)) {
      throw new AppError('Invalid section', HTTP_STATUS.BAD_REQUEST);
    }
    if (!Object.values(FAQ_STATUS).includes(status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }

    const created = await faqRepo.create({
      question,
      answer,
      section,
      isFeatured: Boolean(payload.isFeatured),
      displayOrder: payload.displayOrder ?? 0,
      status,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'faq.created',
      entityType: 'Faq',
      entityId: created.id,
      details: { question, section, status },
      ipAddress: meta.ip,
    });

    logger.info(`Created FAQ #${created.id}`);
    return formatFaq(created);
  }

  async updateFaq(id, payload, admin, meta = {}) {
    const record = await faqRepo.findById(id);
    if (!record) {
      throw new AppError('FAQ not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = { updatedBy: admin?.id ?? null };

    if (payload.question !== undefined) {
      updates.question = String(payload.question).trim();
      if (!updates.question) {
        throw new AppError('Question is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.answer !== undefined) {
      updates.answer = String(payload.answer).trim();
      if (updates.answer.length < 10) {
        throw new AppError(
          'Answer must be at least 10 characters',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }
    if (payload.section !== undefined) {
      if (!Object.values(FAQ_SECTION).includes(payload.section)) {
        throw new AppError('Invalid section', HTTP_STATUS.BAD_REQUEST);
      }
      updates.section = payload.section;
    }
    if (payload.status !== undefined) {
      if (!Object.values(FAQ_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }
    if (payload.isFeatured !== undefined) {
      updates.isFeatured = parseBoolean(payload.isFeatured);
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }

    await record.update(updates);
    await record.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'faq.updated',
      entityType: 'Faq',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatFaq(record);
  }

  async deleteFaq(id, admin, meta = {}) {
    const record = await faqRepo.findById(id);
    if (!record) {
      throw new AppError('FAQ not found', HTTP_STATUS.NOT_FOUND);
    }
    const snapshot = formatFaq(record);
    await record.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'faq.deleted',
      entityType: 'Faq',
      entityId: id,
      details: { question: snapshot.question },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async getFaqById(id) {
    const record = await faqRepo.findById(id);
    if (!record) {
      throw new AppError('FAQ not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatFaq(record);
  }

  async getFaqs(query = {}) {
    const result = await faqRepo.search(query);
    return {
      faqs: result.rows.map(formatFaq),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicFaqs(query = {}) {
    return this.getFaqs({
      ...query,
      publicOnly: true,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
      limit: query.limit || 50,
    });
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(FAQ_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(FAQ_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }
    const record = await faqRepo.findById(id);
    if (!record) {
      throw new AppError('FAQ not found', HTTP_STATUS.NOT_FOUND);
    }
    await record.update({ status, updatedBy: admin?.id ?? null });
    await record.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'faq.status_changed',
      entityType: 'Faq',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });

    return formatFaq(record);
  }

  async toggleFeatured(id, isFeatured, admin, meta = {}) {
    const record = await faqRepo.findById(id);
    if (!record) {
      throw new AppError('FAQ not found', HTTP_STATUS.NOT_FOUND);
    }
    const nextValue =
      isFeatured === undefined || isFeatured === null
        ? !record.isFeatured
        : parseBoolean(isFeatured);

    await record.update({
      isFeatured: nextValue,
      updatedBy: admin?.id ?? null,
    });
    await record.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'faq.featured',
      entityType: 'Faq',
      entityId: id,
      details: { isFeatured: nextValue },
      ipAddress: meta.ip,
    });

    return formatFaq(record);
  }
}

export default new FaqService();
