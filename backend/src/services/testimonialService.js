import sequelize from '../config/database.js';
import TestimonialRepository from '../repositories/TestimonialRepository.js';
import { getModels } from '../database/models/index.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, TESTIMONIAL_STATUS, TESTIMONIAL_TYPE } from '../constants/index.js';
import logger from '../utils/logger.js';

const testimonialRepo = new TestimonialRepository();

const parseBoolean = (value) =>
  value === true || value === 'true' || value === 1 || value === '1';

const resolveTestimonialType = (value) => {
  if (value === TESTIMONIAL_TYPE.EMPLOYEE || value === 'employee') {
    return TESTIMONIAL_TYPE.EMPLOYEE;
  }
  return TESTIMONIAL_TYPE.CLIENT;
};

const isEmployeeType = (type) => type === TESTIMONIAL_TYPE.EMPLOYEE;

const formatTestimonial = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const assertRelated = async ({ serviceId, caseStudyId }) => {
  const { Service, CaseStudy } = getModels();

  if (serviceId !== undefined && serviceId !== null && serviceId !== '') {
    const service = await Service.findByPk(serviceId);
    if (!service) {
      throw new AppError('Service not found', HTTP_STATUS.BAD_REQUEST);
    }
  }

  if (caseStudyId !== undefined && caseStudyId !== null && caseStudyId !== '') {
    const caseStudy = await CaseStudy.findByPk(caseStudyId);
    if (!caseStudy) {
      throw new AppError('Case study not found', HTTP_STATUS.BAD_REQUEST);
    }
  }
};

const applyApproval = (updates, admin, status) => {
  if (
    status === TESTIMONIAL_STATUS.APPROVED ||
    status === TESTIMONIAL_STATUS.PUBLISHED
  ) {
    updates.approvedBy = admin?.id ?? null;
    updates.approvedAt = new Date();
  }
};

class TestimonialService {
  async createTestimonial(payload, admin, meta = {}) {
    const testimonialType = resolveTestimonialType(
      payload.testimonialType || payload.type
    );
    const isEmployee = isEmployeeType(testimonialType);
    const clientName = payload.clientName?.trim();
    const companyName =
      payload.companyName?.trim() || (isEmployee ? 'AppZ Makers' : '');
    const testimonial = payload.testimonial?.trim();
    const rating = parseInt(payload.rating, 10) || (isEmployee ? 5 : 0);
    const status = payload.status || TESTIMONIAL_STATUS.PENDING;

    if (!clientName) {
      throw new AppError('Client name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!isEmployee && !companyName) {
      throw new AppError('Company name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!testimonial) {
      throw new AppError('Testimonial is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!rating || rating < 1 || rating > 5) {
      throw new AppError(
        'Rating must be between 1 and 5',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!Object.values(TESTIMONIAL_STATUS).includes(status)) {
      throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
    }

    if (payload.experience !== undefined && payload.experience !== null && payload.experience !== '') {
      const expVal = String(payload.experience).trim();
      if (!/^[0-9]+$/.test(expVal) || parseInt(expVal, 10) < 0) {
        throw new AppError('Experience must be a valid non-negative integer', HTTP_STATUS.BAD_REQUEST);
      }
    }

    await assertRelated({
      serviceId: payload.serviceId,
      caseStudyId: payload.caseStudyId,
    });

    const data = {
      clientName,
      companyName,
      testimonial,
      rating,
      testimonialType,
      designation: payload.designation ?? null,
      experience: payload.experience ?? null,
      companyLogo: payload.companyLogo ?? null,
      clientPhoto: payload.clientPhoto ?? null,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      country: payload.country ?? null,
      projectName: payload.projectName ?? null,
      serviceId: payload.serviceId || null,
      caseStudyId: payload.caseStudyId || null,
      title: payload.title ?? null,
      videoUrl: payload.videoUrl ?? null,
      linkedinUrl: payload.linkedinUrl ?? null,
      websiteUrl: payload.websiteUrl ?? null,
      isVerified: Boolean(payload.isVerified),
      isFeatured: Boolean(payload.isFeatured),
      displayOrder: payload.displayOrder ?? 0,
      status,
      seoTitle: payload.seoTitle ?? null,
      seoDescription: payload.seoDescription ?? null,
      seoKeywords: payload.seoKeywords ?? null,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    };

    applyApproval(data, admin, status);

    const created = await testimonialRepo.create(data);
    const record = await testimonialRepo.findByIdWithRelations(created.id);

    await logActivity({
      adminId: admin?.id,
      action: 'testimonial.created',
      entityType: 'Testimonial',
      entityId: created.id,
      details: { clientName, companyName, status },
      ipAddress: meta.ip,
    });

    logger.info(`Created Testimonial #${created.id}: ${clientName}`);
    return formatTestimonial(record);
  }

  async updateTestimonial(id, payload, admin, meta = {}) {
    const record = await testimonialRepo.findById(id);
    if (!record) {
      throw new AppError('Testimonial not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};

    if (payload.clientName !== undefined) {
      updates.clientName = String(payload.clientName).trim();
      if (!updates.clientName) {
        throw new AppError('Client name is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.companyName !== undefined) {
      const isEmployee = isEmployeeType(
        payload.testimonialType || payload.type || record.testimonialType
      );
      updates.companyName =
        String(payload.companyName).trim() ||
        (isEmployee ? 'AppZ Makers' : '');
      if (!isEmployee && !updates.companyName) {
        throw new AppError('Company name is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.testimonial !== undefined) {
      updates.testimonial = String(payload.testimonial).trim();
      if (!updates.testimonial) {
        throw new AppError('Testimonial is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.rating !== undefined) {
      const rating = parseInt(payload.rating, 10);
      if (!rating || rating < 1 || rating > 5) {
        throw new AppError(
          'Rating must be between 1 and 5',
          HTTP_STATUS.BAD_REQUEST
        );
      }
      updates.rating = rating;
    }

    await assertRelated({
      serviceId: payload.serviceId,
      caseStudyId: payload.caseStudyId,
    });

    if (payload.experience !== undefined && payload.experience !== null && payload.experience !== '') {
      const expVal = String(payload.experience).trim();
      if (!/^[0-9]+$/.test(expVal) || parseInt(expVal, 10) < 0) {
        throw new AppError('Experience must be a valid non-negative integer', HTTP_STATUS.BAD_REQUEST);
      }
    }

    const simpleFields = [
      'designation',
      'experience',
      'companyLogo',
      'clientPhoto',
      'email',
      'phone',
      'country',
      'projectName',
      'title',
      'videoUrl',
      'linkedinUrl',
      'websiteUrl',
      'seoTitle',
      'seoDescription',
      'seoKeywords',
    ];
    simpleFields.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] = payload[field] === '' ? null : payload[field];
      }
    });

    if (payload.testimonialType !== undefined || payload.type !== undefined) {
      updates.testimonialType = resolveTestimonialType(
        payload.testimonialType || payload.type
      );
    }

    if (payload.serviceId !== undefined) {
      updates.serviceId = payload.serviceId || null;
    }
    if (payload.caseStudyId !== undefined) {
      updates.caseStudyId = payload.caseStudyId || null;
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }
    if (payload.isFeatured !== undefined) {
      updates.isFeatured = parseBoolean(payload.isFeatured);
    }
    if (payload.isVerified !== undefined) {
      updates.isVerified = parseBoolean(payload.isVerified);
    }
    if (payload.status !== undefined) {
      if (!Object.values(TESTIMONIAL_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
      applyApproval(updates, admin, payload.status);
    }

    updates.updatedBy = admin?.id ?? null;

    await record.update(updates);
    const refreshed = await testimonialRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'testimonial.updated',
      entityType: 'Testimonial',
      entityId: id,
      details: {
        clientName: refreshed.clientName,
        fields: Object.keys(updates),
      },
      ipAddress: meta.ip,
    });

    logger.info(`Updated Testimonial #${id}: ${refreshed.clientName}`);
    return formatTestimonial(refreshed);
  }

  async deleteTestimonial(id, admin, meta = {}) {
    const record = await testimonialRepo.findById(id);
    if (!record) {
      throw new AppError('Testimonial not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatTestimonial(record);
    await record.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'testimonial.deleted',
      entityType: 'Testimonial',
      entityId: id,
      details: {
        clientName: snapshot.clientName,
        companyName: snapshot.companyName,
      },
      ipAddress: meta.ip,
    });

    logger.info(`Deleted Testimonial #${id}: ${snapshot.clientName}`);
    return snapshot;
  }

  async getTestimonialById(id) {
    const record = await testimonialRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Testimonial not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatTestimonial(record);
  }

  async getPublicTestimonialById(id) {
    const record = await testimonialRepo.findByIdWithRelations(id);
    if (!record || record.status !== TESTIMONIAL_STATUS.PUBLISHED) {
      throw new AppError('Testimonial not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatTestimonial(record);
  }

  async getTestimonials(query = {}) {
    const result = await testimonialRepo.search(query);
    return {
      testimonials: result.rows.map(formatTestimonial),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicTestimonials(query = {}) {
    const testimonialType = resolveTestimonialType(
      query.testimonialType || query.type || TESTIMONIAL_TYPE.CLIENT
    );
    return this.getTestimonials({
      ...query,
      testimonialType,
      publicOnly: true,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
    });
  }

  async getFeaturedTestimonials(query = {}) {
    return this.getPublicTestimonials({
      ...query,
      testimonialType:
        query.testimonialType || query.type || TESTIMONIAL_TYPE.CLIENT,
      isFeatured: true,
      sort: query.sort || 'display_order',
    });
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(TESTIMONIAL_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(TESTIMONIAL_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const record = await testimonialRepo.findById(id);
    if (!record) {
      throw new AppError('Testimonial not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {
      status,
      updatedBy: admin?.id ?? null,
    };
    applyApproval(updates, admin, status);

    await record.update(updates);
    const refreshed = await testimonialRepo.findByIdWithRelations(id);

    const actionMap = {
      [TESTIMONIAL_STATUS.APPROVED]: 'testimonial.approved',
      [TESTIMONIAL_STATUS.PUBLISHED]: 'testimonial.published',
      [TESTIMONIAL_STATUS.REJECTED]: 'testimonial.rejected',
      [TESTIMONIAL_STATUS.ARCHIVED]: 'testimonial.status_changed',
      [TESTIMONIAL_STATUS.PENDING]: 'testimonial.status_changed',
    };

    await logActivity({
      adminId: admin?.id,
      action: actionMap[status] || 'testimonial.status_changed',
      entityType: 'Testimonial',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });

    if (status === TESTIMONIAL_STATUS.APPROVED) {
      logger.info(`Testimonial Approved #${id}`);
    } else if (status === TESTIMONIAL_STATUS.PUBLISHED) {
      logger.info(`Testimonial Published #${id}`);
    } else if (status === TESTIMONIAL_STATUS.REJECTED) {
      logger.info(`Testimonial Rejected #${id}`);
    } else {
      logger.info(`Testimonial #${id} status → ${status}`);
    }

    return formatTestimonial(refreshed);
  }

  async toggleFeatured(id, isFeatured, admin, meta = {}) {
    const record = await testimonialRepo.findById(id);
    if (!record) {
      throw new AppError('Testimonial not found', HTTP_STATUS.NOT_FOUND);
    }

    const nextValue =
      isFeatured === undefined || isFeatured === null
        ? !record.isFeatured
        : parseBoolean(isFeatured);

    await record.update({
      isFeatured: nextValue,
      updatedBy: admin?.id ?? null,
    });
    const refreshed = await testimonialRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'testimonial.featured',
      entityType: 'Testimonial',
      entityId: id,
      details: { isFeatured: nextValue },
      ipAddress: meta.ip,
    });

    logger.info(
      `Testimonial Featured #${id}: ${refreshed.clientName} → ${nextValue}`
    );
    return formatTestimonial(refreshed);
  }

  async verifyTestimonial(id, isVerified, admin, meta = {}) {
    const record = await testimonialRepo.findById(id);
    if (!record) {
      throw new AppError('Testimonial not found', HTTP_STATUS.NOT_FOUND);
    }

    const nextValue =
      isVerified === undefined || isVerified === null
        ? true
        : parseBoolean(isVerified);

    const updates = {
      isVerified: nextValue,
      updatedBy: admin?.id ?? null,
    };

    if (nextValue) {
      updates.approvedBy = admin?.id ?? null;
      updates.approvedAt = new Date();
      if (
        record.status === TESTIMONIAL_STATUS.PENDING ||
        record.status === TESTIMONIAL_STATUS.REJECTED
      ) {
        updates.status = TESTIMONIAL_STATUS.APPROVED;
      }
    }

    await record.update(updates);
    const refreshed = await testimonialRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'testimonial.verified',
      entityType: 'Testimonial',
      entityId: id,
      details: { isVerified: nextValue },
      ipAddress: meta.ip,
    });

    logger.info(
      `Testimonial Verified #${id}: ${refreshed.clientName} → ${nextValue}`
    );
    return formatTestimonial(refreshed);
  }

  async reorderTestimonials(items, admin, meta = {}) {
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
      await testimonialRepo.reorder(normalized, transaction);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    await logActivity({
      adminId: admin?.id,
      action: 'testimonial.reordered',
      entityType: 'Testimonial',
      entityId: null,
      details: { items: normalized },
      ipAddress: meta.ip,
    });

    logger.info(`Reordered ${normalized.length} testimonials`);

    const { testimonials } = await this.getTestimonials({
      limit: 100,
      sort: 'display_order',
      order: 'ASC',
    });

    return testimonials;
  }
}

export default new TestimonialService();
