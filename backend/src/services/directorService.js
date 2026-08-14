import DirectorRepository from '../repositories/DirectorRepository.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, DIRECTOR_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const directorRepo = new DirectorRepository();

const parseJsonArray = (value, fieldName) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return value
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  throw new AppError(`${fieldName} must be an array`, HTTP_STATUS.BAD_REQUEST);
};

const asArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

const cleanText = (value) => {
  if (value === undefined || value === null) return undefined;
  const text = String(value).trim();
  return text || null;
};

const normalizeEducation = (value) => {
  const arr = parseJsonArray(value, 'education');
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

const normalizeExperience = (value) => {
  const arr = parseJsonArray(value, 'experience');
  if (arr === undefined) return undefined;
  return arr
    .map((item) => {
      if (typeof item === 'string') {
        return { title: item.trim(), company: '', period: '', description: '' };
      }
      return {
        title: String(item?.title || item?.role || '').trim(),
        company: String(item?.company || item?.organization || '').trim(),
        period: String(item?.period || item?.year || '').trim(),
        description: String(item?.description || '').trim(),
      };
    })
    .filter((item) => item.title || item.company);
};

const normalizeAchievements = (value) => {
  const arr = parseJsonArray(value, 'achievements');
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

const normalizeSpecialties = (value) => {
  const arr = parseJsonArray(value, 'specialties');
  if (arr === undefined) return undefined;
  return arr
    .map((item) => (typeof item === 'string' ? item : item?.name || item?.title || ''))
    .map((s) => String(s).trim())
    .filter(Boolean);
};

const formatDirector = (record) => {
  if (!record) return null;
  const data = typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  return {
    ...data,
    education: asArray(data.education),
    experience: asArray(data.experience),
    achievements: asArray(data.achievements),
    specialties: asArray(data.specialties),
    experienceYears:
      data.experienceYears == null || data.experienceYears === ''
        ? null
        : Number(data.experienceYears),
  };
};

const buildPayload = (payload, { creating = false, adminId = null } = {}) => {
  const data = {};

  if (creating || payload.name !== undefined) {
    data.name = String(payload.name || '').trim();
    if (!data.name) throw new AppError('Name is required', HTTP_STATUS.BAD_REQUEST);
  }
  if (creating || payload.designation !== undefined) {
    data.designation = String(payload.designation || '').trim();
    if (!data.designation) {
      throw new AppError('Designation is required', HTTP_STATUS.BAD_REQUEST);
    }
  }

  const assignText = (key, ...aliases) => {
    const source = aliases.find((alias) => payload[alias] !== undefined);
    if (source === undefined && !creating) return;
    const value = payload[source];
    data[key] = creating && value === undefined ? null : cleanText(value);
  };

  assignText('tagline', 'tagline');
  assignText('image', 'image');
  assignText('bannerImage', 'bannerImage', 'banner_image');
  assignText('description', 'description');
  assignText('biography', 'biography');
  assignText('quote', 'quote');
  assignText('email', 'email');
  assignText('phone', 'phone');
  assignText('location', 'location');
  assignText('website', 'website');
  assignText('linkedin', 'linkedin');
  assignText('twitter', 'twitter');
  assignText('facebook', 'facebook');
  assignText('instagram', 'instagram');
  assignText('youtube', 'youtube');

  if (payload.experienceYears !== undefined || payload.experience_years !== undefined) {
    const raw = payload.experienceYears ?? payload.experience_years;
    data.experienceYears = raw === '' || raw == null ? null : Number(raw);
  }

  if (payload.education !== undefined) data.education = normalizeEducation(payload.education) ?? [];
  if (payload.experience !== undefined) data.experience = normalizeExperience(payload.experience) ?? [];
  if (payload.achievements !== undefined) {
    data.achievements = normalizeAchievements(payload.achievements) ?? [];
  }
  if (payload.specialties !== undefined) {
    data.specialties = normalizeSpecialties(payload.specialties) ?? [];
  }

  if (payload.displayOrder !== undefined || payload.display_order !== undefined) {
    data.displayOrder = parseInt(payload.displayOrder ?? payload.display_order, 10) || 0;
  }

  if (payload.status !== undefined) {
    if (!Object.values(DIRECTOR_STATUS).includes(payload.status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }
    data.status = payload.status;
  } else if (creating) {
    data.status = DIRECTOR_STATUS.ACTIVE;
  }

  if (creating) {
    data.education = data.education ?? [];
    data.experience = data.experience ?? [];
    data.achievements = data.achievements ?? [];
    data.specialties = data.specialties ?? [];
    data.createdBy = adminId;
  }
  data.updatedBy = adminId;
  return data;
};

class DirectorService {
  async createDirector(payload, admin, meta = {}) {
    const data = buildPayload(payload, { creating: true, adminId: admin?.id ?? null });
    const created = await directorRepo.create(data);

    await logActivity({
      adminId: admin?.id,
      action: 'director.created',
      entityType: 'Director',
      entityId: created.id,
      details: { name: data.name, designation: data.designation, status: data.status },
      ipAddress: meta.ip,
    });

    logger.info(`Created Director #${created.id}: ${data.name}`);
    return formatDirector(created);
  }

  async updateDirector(id, payload, admin, meta = {}) {
    const record = await directorRepo.findById(id);
    if (!record) {
      throw new AppError('Director not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = buildPayload(payload, { adminId: admin?.id ?? null });
    await record.update(updates);
    await record.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'director.updated',
      entityType: 'Director',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatDirector(record);
  }

  async deleteDirector(id, admin, meta = {}) {
    const record = await directorRepo.findById(id);
    if (!record) {
      throw new AppError('Director not found', HTTP_STATUS.NOT_FOUND);
    }
    const snapshot = formatDirector(record);
    await record.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'director.deleted',
      entityType: 'Director',
      entityId: id,
      details: { name: snapshot.name },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async getDirectorById(id) {
    const record = await directorRepo.findById(id);
    if (!record) {
      throw new AppError('Director not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatDirector(record);
  }

  async getDirectors(query = {}) {
    const result = await directorRepo.search(query);
    return {
      directors: result.rows.map(formatDirector),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicDirectors(query = {}) {
    return this.getDirectors({
      ...query,
      publicOnly: true,
      sort: query.sort || 'display_order',
      order: query.order || 'ASC',
      limit: query.limit || 50,
    });
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(DIRECTOR_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(DIRECTOR_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }
    const record = await directorRepo.findById(id);
    if (!record) {
      throw new AppError('Director not found', HTTP_STATUS.NOT_FOUND);
    }
    await record.update({ status, updatedBy: admin?.id ?? null });
    await record.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'director.status_changed',
      entityType: 'Director',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });

    return formatDirector(record);
  }
}

export default new DirectorService();
