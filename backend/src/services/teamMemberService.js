import sequelize from '../config/database.js';
import TeamMemberRepository from '../repositories/TeamMemberRepository.js';
import TeamRepository from '../repositories/TeamRepository.js';
import { getModels } from '../database/models/index.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, TEAM_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const memberRepo = new TeamMemberRepository();
const teamRepo = new TeamRepository();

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

const formatMember = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const assertTeamExists = async (teamId) => {
  const team = await teamRepo.findById(teamId);
  if (!team) {
    throw new AppError('Department (team) not found', HTTP_STATUS.BAD_REQUEST);
  }
  return team;
};

const assertCaseStudiesExist = async (caseStudyIds = []) => {
  if (!Array.isArray(caseStudyIds) || caseStudyIds.length === 0) return [];
  const ids = [
    ...new Set(
      caseStudyIds
        .map((id) => parseInt(id, 10))
        .filter((id) => !Number.isNaN(id) && id > 0)
    ),
  ];
  if (ids.length === 0) return [];

  const { CaseStudy } = getModels();
  const found = await CaseStudy.findAll({
    where: { id: ids },
    attributes: ['id'],
  });
  if (found.length !== ids.length) {
    throw new AppError(
      'One or more case studies were not found',
      HTTP_STATUS.BAD_REQUEST
    );
  }
  return ids;
};

class TeamMemberService {
  async createTeamMember(payload, admin, meta = {}) {
    const fullName = payload.fullName?.trim();
    const designation = payload.designation?.trim();
    const teamId = parseInt(payload.teamId, 10);

    if (!fullName) {
      throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!designation) {
      throw new AppError('Designation is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!teamId || Number.isNaN(teamId)) {
      throw new AppError(
        'Department (teamId) is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    await assertTeamExists(teamId);
    const caseStudyIds = await assertCaseStudiesExist(payload.caseStudyIds);

    const status = payload.status || TEAM_STATUS.ACTIVE;
    if (!Object.values(TEAM_STATUS).includes(status)) {
      throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
    }

    const data = {
      teamId,
      fullName,
      designation,
      bio: payload.bio ?? null,
      profileImage: payload.profileImage ?? null,
      coverImage: payload.coverImage ?? null,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      linkedin: payload.linkedin ?? null,
      github: payload.github ?? null,
      portfolio: payload.portfolio ?? null,
      experienceYears:
        payload.experienceYears !== undefined && payload.experienceYears !== ''
          ? payload.experienceYears
          : null,
      skills: parseJsonArray(payload.skills, 'skills') ?? [],
      technologies: parseJsonArray(payload.technologies, 'technologies') ?? [],
      achievements: parseJsonArray(payload.achievements, 'achievements') ?? [],
      displayOrder: payload.displayOrder ?? 0,
      isFeatured: Boolean(payload.isFeatured),
      status,
    };

    const transaction = await sequelize.transaction();
    try {
      const created = await memberRepo.create(data, { transaction });
      await memberRepo.syncCaseStudies(created, caseStudyIds, transaction);
      await transaction.commit();

      const member = await memberRepo.findByIdWithRelations(created.id);

      await logActivity({
        adminId: admin?.id,
        action: 'team_member.created',
        entityType: 'TeamMember',
        entityId: created.id,
        details: { fullName: created.fullName, teamId },
        ipAddress: meta.ip,
      });

      logger.info(`Member Added #${created.id}: ${created.fullName}`);
      return formatMember(member);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateTeamMember(id, payload, admin, meta = {}) {
    const member = await memberRepo.findById(id);
    if (!member) {
      throw new AppError('Team member not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};

    if (payload.fullName !== undefined) {
      updates.fullName = String(payload.fullName).trim();
      if (!updates.fullName) {
        throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.designation !== undefined) {
      updates.designation = String(payload.designation).trim();
      if (!updates.designation) {
        throw new AppError('Designation is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.teamId !== undefined) {
      const teamId = parseInt(payload.teamId, 10);
      if (!teamId || Number.isNaN(teamId)) {
        throw new AppError(
          'Department (teamId) is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
      await assertTeamExists(teamId);
      updates.teamId = teamId;
    }

    const simpleFields = [
      'bio',
      'profileImage',
      'coverImage',
      'email',
      'phone',
      'linkedin',
      'github',
      'portfolio',
    ];
    simpleFields.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] = payload[field] === '' ? null : payload[field];
      }
    });

    if (payload.experienceYears !== undefined) {
      updates.experienceYears =
        payload.experienceYears === '' || payload.experienceYears === null
          ? null
          : payload.experienceYears;
    }
    if (payload.skills !== undefined) {
      updates.skills = parseJsonArray(payload.skills, 'skills') ?? [];
    }
    if (payload.technologies !== undefined) {
      updates.technologies =
        parseJsonArray(payload.technologies, 'technologies') ?? [];
    }
    if (payload.achievements !== undefined) {
      updates.achievements =
        parseJsonArray(payload.achievements, 'achievements') ?? [];
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }
    if (payload.isFeatured !== undefined) {
      updates.isFeatured = parseBoolean(payload.isFeatured);
    }
    if (payload.status !== undefined) {
      if (!Object.values(TEAM_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    const transaction = await sequelize.transaction();
    try {
      await member.update(updates, { transaction });
      if (payload.caseStudyIds !== undefined) {
        const caseStudyIds = await assertCaseStudiesExist(payload.caseStudyIds);
        await memberRepo.syncCaseStudies(member, caseStudyIds, transaction);
      }
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const refreshed = await memberRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'team_member.updated',
      entityType: 'TeamMember',
      entityId: id,
      details: { fullName: refreshed.fullName, fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    logger.info(`Updated Team Member #${id}: ${refreshed.fullName}`);
    return formatMember(refreshed);
  }

  async deleteTeamMember(id, admin, meta = {}) {
    const member = await memberRepo.findById(id);
    if (!member) {
      throw new AppError('Team member not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatMember(member);
    await member.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'team_member.deleted',
      entityType: 'TeamMember',
      entityId: id,
      details: { fullName: snapshot.fullName },
      ipAddress: meta.ip,
    });

    logger.info(`Deleted Team Member #${id}: ${snapshot.fullName}`);
    return snapshot;
  }

  async getTeamMemberById(id) {
    const member = await memberRepo.findByIdWithRelations(id);
    if (!member) {
      throw new AppError('Team member not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatMember(member);
  }

  async getPublicTeamMemberById(id) {
    const member = await memberRepo.findByIdWithRelations(id);
    if (!member || member.status !== TEAM_STATUS.ACTIVE) {
      throw new AppError('Team member not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatMember(member);
  }

  async getTeamMembers(query = {}) {
    const result = await memberRepo.search(query);
    return {
      teamMembers: result.rows.map(formatMember),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicTeamMembers(query = {}) {
    return this.getTeamMembers({
      ...query,
      status: TEAM_STATUS.ACTIVE,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
    });
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(TEAM_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(TEAM_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const member = await memberRepo.findById(id);
    if (!member) {
      throw new AppError('Team member not found', HTTP_STATUS.NOT_FOUND);
    }

    await member.update({ status });
    const refreshed = await memberRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'team_member.status_changed',
      entityType: 'TeamMember',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });

    logger.info(`Team Member #${id} status → ${status}`);
    return formatMember(refreshed);
  }

  async toggleFeatured(id, isFeatured, admin, meta = {}) {
    const member = await memberRepo.findById(id);
    if (!member) {
      throw new AppError('Team member not found', HTTP_STATUS.NOT_FOUND);
    }

    const nextValue =
      isFeatured === undefined || isFeatured === null
        ? !member.isFeatured
        : parseBoolean(isFeatured);

    await member.update({ isFeatured: nextValue });
    const refreshed = await memberRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'team_member.featured',
      entityType: 'TeamMember',
      entityId: id,
      details: { isFeatured: nextValue },
      ipAddress: meta.ip,
    });

    logger.info(
      `Team Member Featured #${id}: ${refreshed.fullName} → ${nextValue}`
    );
    return formatMember(refreshed);
  }
}

export default new TeamMemberService();
