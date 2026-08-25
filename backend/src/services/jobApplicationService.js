import sequelize from '../config/database.js';
import JobApplicationRepository from '../repositories/JobApplicationRepository.js';
import VacancyRepository from '../repositories/VacancyRepository.js';
import uploadService from './uploadService.js';
import { logActivity } from './activityLogService.js';
import {
  sendApplicationSubmittedEmail,
  sendApplicationShortlistedEmail,
  sendInterviewScheduledEmail,
  sendOfferSentEmail,
  sendApplicationRejectedEmail,
  sendApplicationHiredEmail,
} from './emailService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  APPLICATION_STATUS,
  VACANCY_STATUS,
  INTERVIEW_MODE,
  APPLICANT_GENDER,
} from '../constants/index.js';
import logger from '../utils/logger.js';

const applicationRepo = new JobApplicationRepository();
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

const parseNullableNumber = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const num = Number(value);
  if (Number.isNaN(num)) {
    throw new AppError('Invalid numeric value', HTTP_STATUS.BAD_REQUEST);
  }
  return num;
};

const formatApplication = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const formatPublicStatus = (record) => {
  const data = formatApplication(record);
  return {
    applicationNumber: data.applicationNumber,
    status: data.status,
    appliedAt: data.appliedAt,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    interviewDate: data.interviewDate,
    interviewMode: data.interviewMode,
    vacancy: data.vacancy
      ? {
          id: data.vacancy.id,
          jobTitle: data.vacancy.jobTitle,
          slug: data.vacancy.slug,
          department: data.vacancy.department,
          location: data.vacancy.location,
        }
      : null,
  };
};

const buildApplicationNumber = (year, sequence) =>
  `APP-${year}-${String(sequence).padStart(6, '0')}`;

const csvEscape = (value) => {
  if (value === null || value === undefined) return '';
  const str = Array.isArray(value) ? value.join('; ') : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const notifyByStatus = async (application, status) => {
  try {
    if (status === APPLICATION_STATUS.SHORTLISTED) {
      await sendApplicationShortlistedEmail(application);
    } else if (status === APPLICATION_STATUS.INTERVIEW_SCHEDULED) {
      await sendInterviewScheduledEmail(application);
      logger.info(`Interview Scheduled #${application.id}`);
    } else if (status === APPLICATION_STATUS.OFFER_SENT) {
      await sendOfferSentEmail(application);
      logger.info(`Offer Sent #${application.id}`);
    } else if (status === APPLICATION_STATUS.REJECTED) {
      await sendApplicationRejectedEmail(application);
      logger.info(`Rejected #${application.id}`);
    } else if (status === APPLICATION_STATUS.HIRED) {
      await sendApplicationHiredEmail(application);
      logger.info(`Hired #${application.id}`);
    }
  } catch (error) {
    logger.error('Application notification email failed:', error.message);
  }
};

class JobApplicationService {
  async apply(payload, file = null, meta = {}) {
    const firstName = payload.firstName?.trim();
    const lastName = payload.lastName?.trim();
    const email = payload.email?.trim().toLowerCase();
    const phone = payload.phone?.trim();
    const vacancyId = parseInt(payload.vacancyId, 10);

    if (!firstName) {
      throw new AppError('First name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!lastName) {
      throw new AppError('Last name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!email) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!phone) {
      throw new AppError('Phone is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!vacancyId) {
      throw new AppError('Vacancy is required', HTTP_STATUS.BAD_REQUEST);
    }

    if (payload.gender && !Object.values(APPLICANT_GENDER).includes(payload.gender)) {
      throw new AppError('Invalid gender value', HTTP_STATUS.BAD_REQUEST);
    }

    let resumeUrl = payload.resumeUrl?.trim() || null;
    if (file) {
      const uploaded = await uploadService.uploadResume(file, {
        prefix: 'resume',
      });
      resumeUrl = uploaded.url;
    }

    if (!resumeUrl) {
      throw new AppError('Resume is required', HTTP_STATUS.BAD_REQUEST);
    }

    const transaction = await sequelize.transaction();
    let createdId;

    try {
      const vacancy = await vacancyRepo.findById(vacancyId, {
        transaction,
        lock: true,
      });

      if (!vacancy || vacancy.status !== VACANCY_STATUS.PUBLISHED) {
        throw new AppError(
          'Vacancy is not open for applications',
          HTTP_STATUS.BAD_REQUEST
        );
      }

      if (
        vacancy.applicationDeadline &&
        new Date(`${vacancy.applicationDeadline}T23:59:59`).getTime() <
          Date.now()
      ) {
        throw new AppError(
          'Application deadline has passed',
          HTTP_STATUS.BAD_REQUEST
        );
      }

      const existing = await applicationRepo.findActiveByVacancyAndEmail(
        vacancyId,
        email,
        transaction
      );
      if (existing) {
        throw new AppError(
          'You have already applied for this vacancy',
          HTTP_STATUS.CONFLICT
        );
      }

      const year = new Date().getFullYear();
      const sequence = await applicationRepo.getNextSequenceForYear(
        year,
        transaction
      );
      const applicationNumber = buildApplicationNumber(year, sequence);

      const created = await applicationRepo.create(
        {
          vacancyId,
          applicationNumber,
          firstName,
          lastName,
          email,
          phone,
          dateOfBirth: payload.dateOfBirth || null,
          gender: payload.gender || null,
          nationality: payload.nationality ?? null,
          currentLocation: payload.currentLocation ?? null,
          address: payload.address ?? null,
          highestQualification: payload.highestQualification ?? null,
          university: payload.university ?? null,
          experienceYears: parseNullableNumber(payload.experienceYears) ?? null,
          currentCompany: payload.currentCompany ?? null,
          currentDesignation: payload.currentDesignation ?? null,
          expectedSalary: parseNullableNumber(payload.expectedSalary) ?? null,
          currency: payload.currency?.trim() || 'LKR',
          noticePeriod: payload.noticePeriod ?? null,
          skills: parseJsonArray(payload.skills, 'skills') ?? [],
          technologies:
            parseJsonArray(payload.technologies, 'technologies') ?? [],
          languages: parseJsonArray(payload.languages, 'languages') ?? [],
          coverLetter: payload.coverLetter ?? null,
          resumeUrl,
          portfolioUrl: payload.portfolioUrl ?? null,
          githubUrl: payload.githubUrl ?? null,
          linkedinUrl: payload.linkedinUrl ?? null,
          websiteUrl: payload.websiteUrl ?? null,
          status: APPLICATION_STATUS.APPLIED,
          appliedAt: new Date(),
        },
        { transaction }
      );

      createdId = created.id;
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const record = await applicationRepo.findByIdWithVacancy(createdId);
    const formatted = formatApplication(record);

    await logActivity({
      adminId: null,
      action: 'job_application.submitted',
      entityType: 'JobApplication',
      entityId: createdId,
      details: {
        applicationNumber: formatted.applicationNumber,
        email: formatted.email,
        vacancyId: formatted.vacancyId,
      },
      ipAddress: meta.ip,
    });

    logger.info(
      `Application Submitted #${createdId}: ${formatted.applicationNumber}`
    );

    // Send confirmation email
    try {
      const emailResult = await sendApplicationSubmittedEmail(formatted);
      if (emailResult && !emailResult.sent) {
        logger.warn(
          `Application confirmation email not delivered for #${formatted.applicationNumber}: SMTP may not be configured`
        );
      } else {
        logger.info(
          `Application confirmation email sent to ${formatted.email} for #${formatted.applicationNumber}`
        );
      }
    } catch (emailError) {
      logger.error(
        `Failed to send application confirmation email for #${formatted.applicationNumber}:`,
        emailError.message
      );
    }

    return formatted;
  }

  async getPublicStatus(applicationNumber) {
    const record = await applicationRepo.findByApplicationNumber(
      applicationNumber
    );
    if (!record) {
      throw new AppError('Application not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatPublicStatus(record);
  }

  async getApplications(query = {}) {
    const result = await applicationRepo.search(query);
    return {
      applications: result.rows.map(formatApplication),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getApplicationById(id) {
    const record = await applicationRepo.findByIdWithVacancy(id);
    if (!record) {
      throw new AppError('Application not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatApplication(record);
  }

  async updateApplication(id, payload, admin, meta = {}) {
    const record = await applicationRepo.findById(id);
    if (!record) {
      throw new AppError('Application not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    const simpleFields = [
      'firstName',
      'lastName',
      'phone',
      'dateOfBirth',
      'gender',
      'nationality',
      'currentLocation',
      'address',
      'highestQualification',
      'university',
      'currentCompany',
      'currentDesignation',
      'currency',
      'noticePeriod',
      'coverLetter',
      'resumeUrl',
      'portfolioUrl',
      'githubUrl',
      'linkedinUrl',
      'websiteUrl',
      'adminRemarks',
      'rejectionReason',
      'interviewer',
      'interviewerNotes',
      'interviewLocation',
      'meetingLink',
    ];

    simpleFields.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] = payload[field] === '' ? null : payload[field];
      }
    });

    if (payload.email !== undefined) {
      updates.email = String(payload.email).trim().toLowerCase();
    }
    if (payload.experienceYears !== undefined) {
      updates.experienceYears = parseNullableNumber(payload.experienceYears);
    }
    if (payload.expectedSalary !== undefined) {
      updates.expectedSalary = parseNullableNumber(payload.expectedSalary);
    }
    if (payload.skills !== undefined) {
      updates.skills = parseJsonArray(payload.skills, 'skills') ?? [];
    }
    if (payload.technologies !== undefined) {
      updates.technologies =
        parseJsonArray(payload.technologies, 'technologies') ?? [];
    }
    if (payload.languages !== undefined) {
      updates.languages = parseJsonArray(payload.languages, 'languages') ?? [];
    }
    if (payload.interviewDate !== undefined) {
      updates.interviewDate = payload.interviewDate || null;
    }
    if (payload.interviewMode !== undefined) {
      if (
        payload.interviewMode &&
        !Object.values(INTERVIEW_MODE).includes(payload.interviewMode)
      ) {
        throw new AppError('Invalid interview mode', HTTP_STATUS.BAD_REQUEST);
      }
      updates.interviewMode = payload.interviewMode || null;
    }
    if (payload.status !== undefined) {
      if (!Object.values(APPLICATION_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
      if (
        payload.status !== APPLICATION_STATUS.APPLIED &&
        !record.reviewedAt
      ) {
        updates.reviewedAt = new Date();
      }
    }

    await record.update(updates);
    const refreshed = await applicationRepo.findByIdWithVacancy(id);

    await logActivity({
      adminId: admin?.id,
      action: 'job_application.updated',
      entityType: 'JobApplication',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatApplication(refreshed);
  }

  async deleteApplication(id, admin, meta = {}) {
    const record = await applicationRepo.findById(id);
    if (!record) {
      throw new AppError('Application not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatApplication(record);
    await record.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'job_application.deleted',
      entityType: 'JobApplication',
      entityId: id,
      details: {
        applicationNumber: snapshot.applicationNumber,
        email: snapshot.email,
      },
      ipAddress: meta.ip,
    });

    logger.info(`Application Deleted #${id}: ${snapshot.applicationNumber}`);
    return snapshot;
  }

  async changeStatus(id, status, payload = {}, admin, meta = {}) {
    if (!Object.values(APPLICATION_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(APPLICATION_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const record = await applicationRepo.findById(id);
    if (!record) {
      throw new AppError('Application not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {
      status,
      reviewedAt: record.reviewedAt || new Date(),
    };

    if (payload.rejectionReason !== undefined) {
      updates.rejectionReason = payload.rejectionReason;
    }
    if (payload.adminRemarks !== undefined) {
      updates.adminRemarks = payload.adminRemarks;
    }

    await record.update(updates);
    const refreshed = await applicationRepo.findByIdWithVacancy(id);
    const formatted = formatApplication(refreshed);

    await logActivity({
      adminId: admin?.id,
      action: 'job_application.status_changed',
      entityType: 'JobApplication',
      entityId: id,
      details: { status, previousStatus: record.status },
      ipAddress: meta.ip,
    });

    logger.info(
      `Status Changed #${id}: ${formatted.applicationNumber} → ${status}`
    );

    await notifyByStatus(formatted, status);
    return formatted;
  }

  async scheduleInterview(id, payload, admin, meta = {}) {
    const record = await applicationRepo.findById(id);
    if (!record) {
      throw new AppError('Application not found', HTTP_STATUS.NOT_FOUND);
    }

    if (!payload.interviewDate) {
      throw new AppError(
        'Interview date is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const mode = payload.interviewMode || INTERVIEW_MODE.ONLINE;
    if (!Object.values(INTERVIEW_MODE).includes(mode)) {
      throw new AppError('Invalid interview mode', HTTP_STATUS.BAD_REQUEST);
    }

    await record.update({
      interviewDate: payload.interviewDate,
      interviewMode: mode,
      meetingLink: payload.meetingLink ?? null,
      interviewLocation: payload.interviewLocation ?? null,
      interviewer: payload.interviewer ?? null,
      interviewerNotes: payload.interviewerNotes ?? null,
      status: APPLICATION_STATUS.INTERVIEW_SCHEDULED,
      reviewedAt: record.reviewedAt || new Date(),
    });

    const refreshed = await applicationRepo.findByIdWithVacancy(id);
    const formatted = formatApplication(refreshed);

    await logActivity({
      adminId: admin?.id,
      action: 'job_application.interview_scheduled',
      entityType: 'JobApplication',
      entityId: id,
      details: {
        interviewDate: formatted.interviewDate,
        interviewMode: formatted.interviewMode,
      },
      ipAddress: meta.ip,
    });

    logger.info(
      `Interview Scheduled #${id}: ${formatted.applicationNumber}`
    );

    await notifyByStatus(formatted, APPLICATION_STATUS.INTERVIEW_SCHEDULED);
    return formatted;
  }

  async updateRemarks(id, payload, admin, meta = {}) {
    const record = await applicationRepo.findById(id);
    if (!record) {
      throw new AppError('Application not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    if (payload.adminRemarks !== undefined) {
      updates.adminRemarks = payload.adminRemarks;
    }
    if (payload.interviewerNotes !== undefined) {
      updates.interviewerNotes = payload.interviewerNotes;
    }
    if (payload.rejectionReason !== undefined) {
      updates.rejectionReason = payload.rejectionReason;
    }

    if (Object.keys(updates).length === 0) {
      throw new AppError(
        'At least one remark field is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    await record.update(updates);
    const refreshed = await applicationRepo.findByIdWithVacancy(id);

    await logActivity({
      adminId: admin?.id,
      action: 'job_application.remarks_updated',
      entityType: 'JobApplication',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatApplication(refreshed);
  }

  async getAnalytics() {
    return applicationRepo.getAnalytics();
  }

  async exportApplications(query = {}) {
    const rows = await applicationRepo.findAllForExport(query);
    const headers = [
      'applicationNumber',
      'firstName',
      'lastName',
      'email',
      'phone',
      'status',
      'vacancyTitle',
      'department',
      'experienceYears',
      'currentLocation',
      'expectedSalary',
      'currency',
      'appliedAt',
      'interviewDate',
      'resumeUrl',
    ];

    const lines = [headers.join(',')];
    rows.forEach((row) => {
      const data = formatApplication(row);
      lines.push(
        [
          data.applicationNumber,
          data.firstName,
          data.lastName,
          data.email,
          data.phone,
          data.status,
          data.vacancy?.jobTitle,
          data.vacancy?.department,
          data.experienceYears,
          data.currentLocation,
          data.expectedSalary,
          data.currency,
          data.appliedAt,
          data.interviewDate,
          data.resumeUrl,
        ]
          .map(csvEscape)
          .join(',')
      );
    });

    return {
      filename: `job-applications-${new Date().toISOString().slice(0, 10)}.csv`,
      content: lines.join('\n'),
      count: rows.length,
    };
  }
}

export default new JobApplicationService();
