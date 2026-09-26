import sequelize from '../config/database.js';
import TeamRepository from '../repositories/TeamRepository.js';
import { getModels } from '../database/models/index.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, TEAM_STATUS, TEAM_SECTION } from '../constants/index.js';
import logger from '../utils/logger.js';

const teamRepo = new TeamRepository();

const formatTeam = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const parseJsonArray = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return [];
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v).trim()).filter(Boolean);
      }
    } catch {
      return value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const parseObjectArray = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return [];
    }
  }
  return [];
};

const cleanText = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const text = String(value).trim();
  return text || null;
};

const normalizeEducation = (value) => {
  const arr = parseObjectArray(value);
  if (arr === undefined) return undefined;
  return arr
    .map((item) => {
      if (typeof item === 'string') {
        return { degree: item.trim(), institution: '', year: '', description: '' };
      }
      return {
        degree: String(item?.degree || item?.title || '').trim(),
        institution: String(item?.institution || item?.school || '').trim(),
        year: String(item?.year || item?.period || '').trim(),
        description: String(item?.description || '').trim(),
      };
    })
    .filter((item) => item.degree || item.institution);
};

const normalizeAchievements = (value) => {
  const arr = parseObjectArray(value);
  if (arr === undefined) return undefined;
  return arr
    .map((item) => {
      if (typeof item === 'string') {
        return { title: item.trim(), year: '', description: '' };
      }
      return {
        title: String(item?.title || item?.name || '').trim(),
        year: String(item?.year || '').trim(),
        description: String(item?.description || '').trim(),
      };
    })
    .filter((item) => item.title);
};

const MENTOR_TEXT_FIELDS = [
  'email',
  'phone',
  'location',
  'website',
  'linkedin',
  'twitter',
  'facebook',
  'instagram',
  'youtube',
];

const normalizeLeadershipRole = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const role = String(value).trim();
  return role ? role.slice(0, 150) : null;
};

const mentorProfileUpdates = (payload, { defaults = false } = {}) => {
  const updates = {};
  for (const key of MENTOR_TEXT_FIELDS) {
    if (payload[key] !== undefined) updates[key] = cleanText(payload[key]);
    else if (defaults) updates[key] = null;
  }
  if (payload.education !== undefined) updates.education = normalizeEducation(payload.education) ?? [];
  else if (defaults) updates.education = [];
  if (payload.achievements !== undefined) {
    updates.achievements = normalizeAchievements(payload.achievements) ?? [];
  } else if (defaults) updates.achievements = [];
  return updates;
};

const normalizeIdList = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) {
    return [...new Set(value.map((v) => parseInt(v, 10)).filter((n) => Number.isInteger(n) && n > 0))];
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return normalizeIdList(parsed);
    } catch {
      return [
        ...new Set(
          value
            .split(',')
            .map((s) => parseInt(s.trim(), 10))
            .filter((n) => Number.isInteger(n) && n > 0)
        ),
      ];
    }
  }
  return [];
};

const normalizeMembers = (value) => {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) return [];
  return value
    .map((m) => {
      const name = String(m?.name || m?.fullName || '').trim();
      const position = String(m?.position || m?.designation || '').trim();
      const id = m?.id ? parseInt(m.id, 10) : null;
      const image = m?.image || m?.profileImage || m?.photo || null;
      if (!name || !position) return null;
      return {
        id: Number.isInteger(id) && id > 0 ? id : null,
        name,
        position,
        image: image ? String(image).trim() : null,
      };
    })
    .filter(Boolean);
};

const assertCaseStudiesExist = async (ids = []) => {
  if (!ids.length) return [];
  const { CaseStudy } = getModels();
  const found = await CaseStudy.findAll({
    where: { id: ids },
    attributes: ['id'],
  });
  if (found.length !== ids.length) {
    throw new AppError('One or more case studies were not found', HTTP_STATUS.BAD_REQUEST);
  }
  return ids;
};

const assertServicesExist = async (ids = []) => {
  if (!ids.length) return [];
  const { Service } = getModels();
  const found = await Service.findAll({
    where: { id: ids },
    attributes: ['id'],
  });
  if (found.length !== ids.length) {
    throw new AppError('One or more services were not found', HTTP_STATUS.BAD_REQUEST);
  }
  return ids;
};

const syncMembers = async (teamId, members, transaction) => {
  const { TeamMember } = getModels();
  const existing = await TeamMember.findAll({
    where: { teamId },
    transaction,
  });
  const existingById = new Map(existing.map((m) => [m.id, m]));
  const keepIds = new Set();

  for (let i = 0; i < members.length; i += 1) {
    const item = members[i];
    if (item.id && existingById.has(item.id)) {
      const row = existingById.get(item.id);
      await row.update(
        {
          fullName: item.name,
          designation: item.position,
          profileImage: item.image || null,
          displayOrder: i,
          status: 'active',
        },
        { transaction }
      );
      keepIds.add(item.id);
    } else {
      const created = await TeamMember.create(
        {
          teamId,
          fullName: item.name,
          designation: item.position,
          profileImage: item.image || null,
          displayOrder: i,
          status: 'active',
        },
        { transaction }
      );
      keepIds.add(created.id);
    }
  }

  for (const row of existing) {
    if (!keepIds.has(row.id)) {
      await row.destroy({ transaction });
    }
  }
};

const teamInclude = () => {
  const { TeamMember, CaseStudy, Service } = getModels();
  return [
    {
      model: TeamMember,
      as: 'members',
      required: false,
      attributes: ['id', 'fullName', 'designation', 'displayOrder', 'status', 'profileImage'],
    },
    {
      model: CaseStudy,
      as: 'caseStudies',
      required: false,
      attributes: ['id', 'title', 'slug', 'status', 'coverImage'],
      through: { attributes: [] },
    },
    {
      model: Service,
      as: 'services',
      required: false,
      attributes: ['id', 'title', 'slug', 'status'],
      through: { attributes: [] },
    },
  ];
};

class TeamService {
  async createTeam(payload, admin, meta = {}) {
    const name = payload.name?.trim();
    if (!name) {
      throw new AppError('Team name is required', HTTP_STATUS.BAD_REQUEST);
    }

    const baseSlug = payload.slug?.trim()
      ? slugify(payload.slug)
      : slugify(name);

    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      teamRepo.slugExists(candidate)
    );

    const status = payload.status || TEAM_STATUS.ACTIVE;
    if (!Object.values(TEAM_STATUS).includes(status)) {
      throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
    }

    const section = payload.section || TEAM_SECTION.FAMILY;
    if (!Object.values(TEAM_SECTION).includes(section)) {
      throw new AppError('Invalid section value', HTTP_STATUS.BAD_REQUEST);
    }

    const caseStudyIds = await assertCaseStudiesExist(
      normalizeIdList(payload.caseStudyIds) || []
    );
    const serviceIds = await assertServicesExist(
      normalizeIdList(payload.serviceIds) || []
    );
    const members = normalizeMembers(payload.members) || [];

    const created = await sequelize.transaction(async (transaction) => {
      const team = await teamRepo.create(
        {
          name,
          slug,
          logo: payload.logo || null,
          leadName: payload.leadName?.trim() || null,
          leadPosition: payload.leadPosition?.trim() || null,
          leadImage: payload.leadImage || null,
          description: payload.description ?? null,
          mentorshipTopics:
            payload.mentorshipTopics !== undefined
              ? parseJsonArray(payload.mentorshipTopics)
              : null,
          ...mentorProfileUpdates(payload, { defaults: true }),
          leadershipRole: normalizeLeadershipRole(payload.leadershipRole) ?? null,
          section,
          displayOrder: payload.displayOrder ?? 0,
          status,
        },
        { transaction }
      );

      if (members.length) {
        await syncMembers(team.id, members, transaction);
      }
      if (caseStudyIds.length) {
        await team.setCaseStudies(caseStudyIds, { transaction });
      }
      if (serviceIds.length) {
        await team.setServices(serviceIds, { transaction });
      }

      return team;
    });

    const team = await teamRepo.findById(created.id, { include: teamInclude() });

    await logActivity({
      adminId: admin?.id,
      action: 'team.created',
      entityType: 'Team',
      entityId: created.id,
      details: { name: created.name, slug: created.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Created Team #${created.id}: ${created.name}`);
    return formatTeam(team);
  }

  async updateTeam(id, payload, admin, meta = {}) {
    const team = await teamRepo.findById(id);
    if (!team) {
      throw new AppError('Team not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};

    if (payload.name !== undefined) {
      updates.name = String(payload.name).trim();
      if (!updates.name) {
        throw new AppError('Team name is required', HTTP_STATUS.BAD_REQUEST);
      }
    }

    if (payload.slug !== undefined || payload.name !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.name ?? team.name);
      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        teamRepo.slugExists(candidate, team.id)
      );
    }

    if (payload.logo !== undefined) {
      updates.logo = payload.logo === '' ? null : payload.logo;
    }
    if (payload.leadName !== undefined) {
      updates.leadName =
        payload.leadName === '' || payload.leadName == null
          ? null
          : String(payload.leadName).trim();
    }
    if (payload.leadPosition !== undefined) {
      updates.leadPosition =
        payload.leadPosition === '' || payload.leadPosition == null
          ? null
          : String(payload.leadPosition).trim();
    }
    if (payload.leadImage !== undefined) {
      updates.leadImage = payload.leadImage === '' ? null : payload.leadImage;
    }
    if (payload.description !== undefined) {
      updates.description =
        payload.description === '' ? null : payload.description;
    }
    if (payload.mentorshipTopics !== undefined) {
      updates.mentorshipTopics = parseJsonArray(payload.mentorshipTopics);
    }
    Object.assign(updates, mentorProfileUpdates(payload));
    if (payload.leadershipRole !== undefined) {
      updates.leadershipRole = normalizeLeadershipRole(payload.leadershipRole);
    }
    if (payload.section !== undefined) {
      if (!Object.values(TEAM_SECTION).includes(payload.section)) {
        throw new AppError('Invalid section value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.section = payload.section;
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }
    if (payload.status !== undefined) {
      if (!Object.values(TEAM_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }

    const caseStudyIds =
      payload.caseStudyIds !== undefined
        ? await assertCaseStudiesExist(normalizeIdList(payload.caseStudyIds) || [])
        : undefined;
    const serviceIds =
      payload.serviceIds !== undefined
        ? await assertServicesExist(normalizeIdList(payload.serviceIds) || [])
        : undefined;
    const members =
      payload.members !== undefined ? normalizeMembers(payload.members) || [] : undefined;

    await sequelize.transaction(async (transaction) => {
      if (Object.keys(updates).length) {
        await team.update(updates, { transaction });
      }
      if (members !== undefined) {
        await syncMembers(team.id, members, transaction);
      }
      if (caseStudyIds !== undefined) {
        await team.setCaseStudies(caseStudyIds, { transaction });
      }
      if (serviceIds !== undefined) {
        await team.setServices(serviceIds, { transaction });
      }
    });

    const refreshed = await teamRepo.findById(id, { include: teamInclude() });

    await logActivity({
      adminId: admin?.id,
      action: 'team.updated',
      entityType: 'Team',
      entityId: team.id,
      details: {
        name: refreshed.name,
        fields: [
          ...Object.keys(updates),
          ...(members !== undefined ? ['members'] : []),
          ...(caseStudyIds !== undefined ? ['caseStudyIds'] : []),
          ...(serviceIds !== undefined ? ['serviceIds'] : []),
        ],
      },
      ipAddress: meta.ip,
    });

    logger.info(`Updated Team #${team.id}: ${refreshed.name}`);
    return formatTeam(refreshed);
  }

  async deleteTeam(id, admin, meta = {}) {
    const team = await teamRepo.findById(id, { include: teamInclude() });
    if (!team) {
      throw new AppError('Team not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatTeam(team);
    const { TeamMember } = getModels();

    await sequelize.transaction(async (transaction) => {
      await team.setCaseStudies([], { transaction });
      await team.setServices([], { transaction });
      await TeamMember.destroy({ where: { teamId: id }, transaction });
      await team.destroy({ transaction });
    });

    await logActivity({
      adminId: admin?.id,
      action: 'team.deleted',
      entityType: 'Team',
      entityId: id,
      details: { name: snapshot.name, slug: snapshot.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Deleted Team #${id}: ${snapshot.name}`);
    return snapshot;
  }

  async getTeamById(id) {
    const team = await teamRepo.findById(id, { include: teamInclude() });
    if (!team) {
      throw new AppError('Team not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatTeam(team);
  }

  async getTeams(query = {}) {
    const result = await teamRepo.search({
      ...query,
      includeRelations: true,
    });
    return {
      teams: result.rows.map(formatTeam),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicTeams(query = {}) {
    return this.getTeams({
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

    const team = await teamRepo.findById(id);
    if (!team) {
      throw new AppError('Team not found', HTTP_STATUS.NOT_FOUND);
    }

    await team.update({ status });
    const refreshed = await teamRepo.findById(id, { include: teamInclude() });

    await logActivity({
      adminId: admin?.id,
      action: 'team.status_changed',
      entityType: 'Team',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });

    logger.info(`Team #${id} status → ${status}`);
    return formatTeam(refreshed);
  }
}

export default new TeamService();
