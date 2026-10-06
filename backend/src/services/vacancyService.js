import sequelize from '../config/database.js';
import VacancyRepository from '../repositories/VacancyRepository.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  VACANCY_STATUS,
  VACANCY_EMPLOYMENT_TYPE,
  VACANCY_WORK_MODE,
  VACANCY_SALARY_TYPE,
} from '../constants/index.js';
import logger from '../utils/logger.js';
import {
  sanitizeShortDescription,
  sanitizeDescription,
} from '../validators/textValidators.js';

const vacancyRepo = new VacancyRepository();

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

const parseNullableNumber = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const num = Number(value);
  if (Number.isNaN(num)) {
    throw new AppError('Invalid numeric value', HTTP_STATUS.BAD_REQUEST);
  }
  return num;
};

const formatVacancy = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const assertEnums = (payload) => {
  if (
    payload.employmentType !== undefined &&
    !Object.values(VACANCY_EMPLOYMENT_TYPE).includes(payload.employmentType)
  ) {
    throw new AppError(
      `employmentType must be one of: ${Object.values(VACANCY_EMPLOYMENT_TYPE).join(', ')}`,
      HTTP_STATUS.BAD_REQUEST
    );
  }
  if (
    payload.workMode !== undefined &&
    !Object.values(VACANCY_WORK_MODE).includes(payload.workMode)
  ) {
    throw new AppError(
      `workMode must be one of: ${Object.values(VACANCY_WORK_MODE).join(', ')}`,
      HTTP_STATUS.BAD_REQUEST
    );
  }
  if (
    payload.salaryType !== undefined &&
    !Object.values(VACANCY_SALARY_TYPE).includes(payload.salaryType)
  ) {
    throw new AppError(
      `salaryType must be one of: ${Object.values(VACANCY_SALARY_TYPE).join(', ')}`,
      HTTP_STATUS.BAD_REQUEST
    );
  }
  if (
    payload.status !== undefined &&
    !Object.values(VACANCY_STATUS).includes(payload.status)
  ) {
    throw new AppError(
      `status must be one of: ${Object.values(VACANCY_STATUS).join(', ')}`,
      HTTP_STATUS.BAD_REQUEST
    );
  }
};

class VacancyService {
  async createVacancy(payload, admin, meta = {}) {
    const jobTitle = payload.jobTitle?.trim();
    const department = payload.department?.trim();
    const employmentType =
      payload.employmentType || VACANCY_EMPLOYMENT_TYPE.FULL_TIME;
    const location = payload.location?.trim();
    const experienceRequired = payload.experienceRequired?.trim();
    const applicationDeadline = payload.applicationDeadline;
    const status = payload.status || VACANCY_STATUS.DRAFT;

    if (!jobTitle) {
      throw new AppError('Job title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!department) {
      throw new AppError('Department is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!employmentType) {
      throw new AppError(
        'Employment type is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!location) {
      throw new AppError('Location is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!experienceRequired) {
      throw new AppError(
        'Experience required is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!applicationDeadline) {
      throw new AppError(
        'Application deadline is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    assertEnums({
      employmentType,
      workMode: payload.workMode,
      salaryType: payload.salaryType,
      status,
    });

    const baseSlug = payload.slug?.trim()
      ? slugify(payload.slug)
      : slugify(jobTitle);
    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      vacancyRepo.slugExists(candidate)
    );

    const data = {
      jobTitle,
      slug,
      department,
      employmentType,
      experienceLevel: payload.experienceLevel ?? null,
      experienceRequired,
      education: payload.education ?? null,
      vacancyCount: parseInt(payload.vacancyCount, 10) || 1,
      location,
      workMode: payload.workMode || VACANCY_WORK_MODE.ON_SITE,
      salaryType: payload.salaryType || VACANCY_SALARY_TYPE.NEGOTIABLE,
      minimumSalary: parseNullableNumber(payload.minimumSalary) ?? null,
      maximumSalary: parseNullableNumber(payload.maximumSalary) ?? null,
      currency: payload.currency?.trim() || 'LKR',
      shortDescription: sanitizeShortDescription(payload.shortDescription),
      jobDescription:
        payload.jobDescription != null
          ? sanitizeDescription(payload.jobDescription)
          : null,
      responsibilities:
        parseJsonArray(payload.responsibilities, 'responsibilities') ?? [],
      requirements: parseJsonArray(payload.requirements, 'requirements') ?? [],
      benefits: parseJsonArray(payload.benefits, 'benefits') ?? [],
      skills: parseJsonArray(payload.skills, 'skills') ?? [],
      technologies: parseJsonArray(payload.technologies, 'technologies') ?? [],
      applicationDeadline,
      joiningDate: payload.joiningDate || null,
      status,
      isFeatured: Boolean(payload.isFeatured),
      displayOrder: payload.displayOrder ?? 0,
      seoTitle: payload.seoTitle ?? null,
      seoDescription: payload.seoDescription ?? null,
      seoKeywords: payload.seoKeywords ?? null,
      canonicalUrl: payload.canonicalUrl ?? null,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    };

    const created = await vacancyRepo.create(data);
    const record = await vacancyRepo.findByIdWithRelations(created.id);

    await logActivity({
      adminId: admin?.id,
      action: 'vacancy.created',
      entityType: 'Vacancy',
      entityId: created.id,
      details: { jobTitle, slug, status },
      ipAddress: meta.ip,
    });

    logger.info(`Vacancy Created #${created.id}: ${jobTitle}`);
    return formatVacancy(record);
  }

  async updateVacancy(id, payload, admin, meta = {}) {
    const record = await vacancyRepo.findById(id);
    if (!record) {
      throw new AppError('Vacancy not found', HTTP_STATUS.NOT_FOUND);
    }

    assertEnums(payload);

    const updates = {};

    if (payload.jobTitle !== undefined) {
      updates.jobTitle = String(payload.jobTitle).trim();
      if (!updates.jobTitle) {
        throw new AppError('Job title is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.department !== undefined) {
      updates.department = String(payload.department).trim();
      if (!updates.department) {
        throw new AppError('Department is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.location !== undefined) {
      updates.location = String(payload.location).trim();
      if (!updates.location) {
        throw new AppError('Location is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.experienceRequired !== undefined) {
      updates.experienceRequired = String(payload.experienceRequired).trim();
      if (!updates.experienceRequired) {
        throw new AppError(
          'Experience required is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }
    if (payload.applicationDeadline !== undefined) {
      if (!payload.applicationDeadline) {
        throw new AppError(
          'Application deadline is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
      updates.applicationDeadline = payload.applicationDeadline;
    }

    if (payload.slug !== undefined || payload.jobTitle !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.jobTitle ?? record.jobTitle);
      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        vacancyRepo.slugExists(candidate, record.id)
      );
    }

    const simpleFields = [
      'employmentType',
      'experienceLevel',
      'education',
      'workMode',
      'salaryType',
      'currency',
      'joiningDate',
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

    if (payload.shortDescription !== undefined) {
      updates.shortDescription = sanitizeShortDescription(payload.shortDescription);
    }
    if (payload.jobDescription !== undefined) {
      updates.jobDescription =
        payload.jobDescription === '' || payload.jobDescription == null
          ? null
          : sanitizeDescription(payload.jobDescription);
    }

    if (payload.vacancyCount !== undefined) {
      updates.vacancyCount = parseInt(payload.vacancyCount, 10) || 1;
    }
    if (payload.minimumSalary !== undefined) {
      updates.minimumSalary = parseNullableNumber(payload.minimumSalary);
    }
    if (payload.maximumSalary !== undefined) {
      updates.maximumSalary = parseNullableNumber(payload.maximumSalary);
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }
    if (payload.isFeatured !== undefined) {
      updates.isFeatured = parseBoolean(payload.isFeatured);
    }
    if (payload.status !== undefined) {
      updates.status = payload.status;
    }

    const jsonFields = [
      'responsibilities',
      'requirements',
      'benefits',
      'skills',
      'technologies',
    ];
    jsonFields.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] = parseJsonArray(payload[field], field) ?? [];
      }
    });

    updates.updatedBy = admin?.id ?? null;

    await record.update(updates);
    const refreshed = await vacancyRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'vacancy.updated',
      entityType: 'Vacancy',
      entityId: id,
      details: {
        jobTitle: refreshed.jobTitle,
        fields: Object.keys(updates),
      },
      ipAddress: meta.ip,
    });

    logger.info(`Vacancy Updated #${id}: ${refreshed.jobTitle}`);
    return formatVacancy(refreshed);
  }

  async deleteVacancy(id, admin, meta = {}) {
    const record = await vacancyRepo.findById(id);
    if (!record) {
      throw new AppError('Vacancy not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatVacancy(record);
    await record.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'vacancy.deleted',
      entityType: 'Vacancy',
      entityId: id,
      details: {
        jobTitle: snapshot.jobTitle,
        slug: snapshot.slug,
      },
      ipAddress: meta.ip,
    });

    logger.info(`Vacancy Deleted #${id}: ${snapshot.jobTitle}`);
    return snapshot;
  }

  async getVacancyById(id) {
    const record = await vacancyRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Vacancy not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatVacancy(record);
  }

  async getPublicVacancyBySlug(slug) {
    const record = await vacancyRepo.findBySlug(slug);
    if (!record || record.status !== VACANCY_STATUS.PUBLISHED) {
      throw new AppError('Vacancy not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatVacancy(record);
  }

  async getVacancies(query = {}) {
    const result = await vacancyRepo.search(query);
    return {
      vacancies: result.rows.map(formatVacancy),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicVacancies(query = {}) {
    return this.getVacancies({
      ...query,
      publicOnly: true,
      sort: query.sort || 'newest',
    });
  }

  async getFeaturedVacancies(query = {}) {
    return this.getPublicVacancies({
      ...query,
      isFeatured: true,
      sort: query.sort || 'featured',
    });
  }

  async getLatestVacancies(query = {}) {
    return this.getPublicVacancies({
      ...query,
      sort: 'newest',
      limit: query.limit || 10,
    });
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(VACANCY_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(VACANCY_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const record = await vacancyRepo.findById(id);
    if (!record) {
      throw new AppError('Vacancy not found', HTTP_STATUS.NOT_FOUND);
    }

    await record.update({
      status,
      updatedBy: admin?.id ?? null,
    });
    const refreshed = await vacancyRepo.findByIdWithRelations(id);

    const actionMap = {
      [VACANCY_STATUS.PUBLISHED]: 'vacancy.published',
      [VACANCY_STATUS.CLOSED]: 'vacancy.closed',
      [VACANCY_STATUS.ARCHIVED]: 'vacancy.archived',
      [VACANCY_STATUS.DRAFT]: 'vacancy.status_changed',
    };

    await logActivity({
      adminId: admin?.id,
      action: actionMap[status] || 'vacancy.status_changed',
      entityType: 'Vacancy',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });

    if (status === VACANCY_STATUS.PUBLISHED) {
      logger.info(`Vacancy Published #${id}: ${refreshed.jobTitle}`);
    } else if (status === VACANCY_STATUS.CLOSED) {
      logger.info(`Vacancy Closed #${id}: ${refreshed.jobTitle}`);
    } else if (status === VACANCY_STATUS.ARCHIVED) {
      logger.info(`Vacancy Archived #${id}: ${refreshed.jobTitle}`);
    } else {
      logger.info(`Vacancy #${id} status → ${status}`);
    }

    return formatVacancy(refreshed);
  }

  async toggleFeatured(id, isFeatured, admin, meta = {}) {
    const record = await vacancyRepo.findById(id);
    if (!record) {
      throw new AppError('Vacancy not found', HTTP_STATUS.NOT_FOUND);
    }

    const nextValue =
      isFeatured === undefined || isFeatured === null
        ? !record.isFeatured
        : parseBoolean(isFeatured);

    await record.update({
      isFeatured: nextValue,
      updatedBy: admin?.id ?? null,
    });
    const refreshed = await vacancyRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'vacancy.featured',
      entityType: 'Vacancy',
      entityId: id,
      details: { isFeatured: nextValue },
      ipAddress: meta.ip,
    });

    logger.info(
      `Vacancy Featured #${id}: ${refreshed.jobTitle} → ${nextValue}`
    );
    return formatVacancy(refreshed);
  }

  async duplicateVacancy(id, admin, meta = {}) {
    const record = await vacancyRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Vacancy not found', HTTP_STATUS.NOT_FOUND);
    }

    const source = formatVacancy(record);
    const baseSlug = slugify(`${source.jobTitle}-copy`);
    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      vacancyRepo.slugExists(candidate)
    );

    const data = {
      jobTitle: `${source.jobTitle} (Copy)`,
      slug,
      department: source.department,
      employmentType: source.employmentType,
      experienceLevel: source.experienceLevel,
      experienceRequired: source.experienceRequired,
      education: source.education,
      vacancyCount: source.vacancyCount,
      location: source.location,
      workMode: source.workMode,
      salaryType: source.salaryType,
      minimumSalary: source.minimumSalary,
      maximumSalary: source.maximumSalary,
      currency: source.currency,
      shortDescription: source.shortDescription,
      jobDescription: source.jobDescription,
      responsibilities: source.responsibilities ?? [],
      requirements: source.requirements ?? [],
      benefits: source.benefits ?? [],
      skills: source.skills ?? [],
      technologies: source.technologies ?? [],
      applicationDeadline: source.applicationDeadline,
      joiningDate: source.joiningDate,
      status: VACANCY_STATUS.DRAFT,
      isFeatured: false,
      displayOrder: source.displayOrder ?? 0,
      seoTitle: source.seoTitle,
      seoDescription: source.seoDescription,
      seoKeywords: source.seoKeywords,
      canonicalUrl: source.canonicalUrl,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    };

    const created = await vacancyRepo.create(data);
    const duplicated = await vacancyRepo.findByIdWithRelations(created.id);

    await logActivity({
      adminId: admin?.id,
      action: 'vacancy.duplicated',
      entityType: 'Vacancy',
      entityId: created.id,
      details: {
        sourceId: id,
        jobTitle: duplicated.jobTitle,
        slug: duplicated.slug,
      },
      ipAddress: meta.ip,
    });

    logger.info(
      `Vacancy Duplicated #${id} → #${created.id}: ${duplicated.jobTitle}`
    );
    return formatVacancy(duplicated);
  }

  async reorderVacancies(items, admin, meta = {}) {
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
      await vacancyRepo.reorder(normalized, transaction);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    await logActivity({
      adminId: admin?.id,
      action: 'vacancy.reordered',
      entityType: 'Vacancy',
      entityId: null,
      details: { items: normalized },
      ipAddress: meta.ip,
    });

    logger.info(`Reordered ${normalized.length} vacancies`);

    const { vacancies } = await this.getVacancies({
      limit: 100,
      sort: 'display_order',
      order: 'ASC',
    });

    return vacancies;
  }
}

export default new VacancyService();
