import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { VACANCY_STATUS } from '../constants/index.js';

class VacancyRepository extends BaseRepository {
  constructor() {
    const { Vacancy } = getModels();
    super(Vacancy);
  }

  getDefaultIncludes() {
    const { Admin } = getModels();
    return [
      {
        model: Admin,
        as: 'creator',
        attributes: ['id', 'fullName', 'email'],
        required: false,
      },
      {
        model: Admin,
        as: 'updater',
        attributes: ['id', 'fullName', 'email'],
        required: false,
      },
    ];
  }

  async findByIdWithRelations(id) {
    return this.findById(id, {
      include: this.getDefaultIncludes(),
    });
  }

  async findBySlug(slug, options = {}) {
    return this.findOne({
      where: { slug },
      include: this.getDefaultIncludes(),
      ...options,
    });
  }

  async slugExists(slug, excludeId = null) {
    const where = { slug };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const count = await this.count({ where, paranoid: false });
    return count > 0;
  }

  async search({
    search,
    department,
    employmentType,
    experienceLevel,
    location,
    workMode,
    remote,
    skill,
    technology,
    status,
    isFeatured,
    publicOnly = false,
    page = 1,
    limit = 10,
    sort = 'newest',
    order = 'DESC',
  } = {}) {
    const where = {};
    const andConditions = [];

    if (publicOnly) {
      where.status = VACANCY_STATUS.PUBLISHED;
    } else if (status) {
      where.status = status;
    }

    if (department && String(department).trim()) {
      where.department = { [Op.like]: `%${String(department).trim()}%` };
    }

    if (employmentType) {
      where.employmentType = employmentType;
    }

    if (experienceLevel && String(experienceLevel).trim()) {
      where.experienceLevel = {
        [Op.like]: `%${String(experienceLevel).trim()}%`,
      };
    }

    if (location && String(location).trim()) {
      where.location = { [Op.like]: `%${String(location).trim()}%` };
    }

    const wantRemote =
      remote === true ||
      remote === 'true' ||
      remote === '1' ||
      remote === 1 ||
      workMode === 'remote';

    if (wantRemote) {
      where.workMode = 'remote';
    } else if (workMode) {
      where.workMode = workMode;
    }

    if (isFeatured !== undefined && isFeatured !== null && isFeatured !== '') {
      where.isFeatured =
        isFeatured === true ||
        isFeatured === 'true' ||
        isFeatured === '1' ||
        isFeatured === 1;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { jobTitle: { [Op.like]: term } },
          { department: { [Op.like]: term } },
          { location: { [Op.like]: term } },
          { shortDescription: { [Op.like]: term } },
          { jobDescription: { [Op.like]: term } },
          { experienceLevel: { [Op.like]: term } },
          { seoKeywords: { [Op.like]: term } },
          Sequelize.where(Sequelize.cast(Sequelize.col('skills'), 'CHAR'), {
            [Op.like]: term,
          }),
          Sequelize.where(
            Sequelize.cast(Sequelize.col('technologies'), 'CHAR'),
            { [Op.like]: term }
          ),
        ],
      });
    }

    if (skill && String(skill).trim()) {
      const skillTerm = `%${String(skill).trim()}%`;
      andConditions.push(
        Sequelize.where(Sequelize.cast(Sequelize.col('skills'), 'CHAR'), {
          [Op.like]: skillTerm,
        })
      );
    }

    if (technology && String(technology).trim()) {
      const techTerm = `%${String(technology).trim()}%`;
      andConditions.push(
        Sequelize.where(Sequelize.cast(Sequelize.col('technologies'), 'CHAR'), {
          [Op.like]: techTerm,
        })
      );
    }

    if (andConditions.length > 0) {
      where[Op.and] = andConditions;
    }

    const sortKey = String(sort || 'newest').toLowerCase();
    let orderClause;

    if (sortKey === 'newest') {
      orderClause = [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ];
    } else if (sortKey === 'oldest') {
      orderClause = [
        ['created_at', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (sortKey === 'salary') {
      orderClause = [
        ['minimum_salary', 'DESC'],
        ['maximum_salary', 'DESC'],
        ['id', 'DESC'],
      ];
    } else if (sortKey === 'featured') {
      orderClause = [
        ['is_featured', 'DESC'],
        ['display_order', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (sortKey === 'deadline') {
      orderClause = [
        ['application_deadline', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (sortKey === 'display_order' || sortKey === 'displayorder') {
      // Use underscored column names (subQuery: false + joins)
      orderClause = [
        ['display_order', 'ASC'],
        ['id', 'ASC'],
      ];
    } else {
      const sortMap = {
        job_title: 'job_title',
        jobtitle: 'job_title',
        department: 'department',
        location: 'location',
        status: 'status',
        created_at: 'created_at',
        createdat: 'created_at',
        display_order: 'display_order',
        displayorder: 'display_order',
      };
      const key = sortKey.replace(/-/g, '_');
      const sortField =
        sortMap[key] || sortMap[key.replace(/_/g, '')] || 'created_at';
      const sortDir = String(order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
      orderClause = [
        [sortField, sortDir],
        ['id', 'DESC'],
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    const { rows, count } = await this.findAndCountAll({
      where,
      include: this.getDefaultIncludes(),
      order: orderClause,
      limit: parsedLimit,
      offset,
      distinct: true,
      subQuery: false,
    });

    return {
      rows,
      count,
      page: parsedPage,
      limit: parsedLimit,
    };
  }

  async reorder(items = [], transaction = null) {
    const updates = items.map((item) =>
      this.model.update(
        { displayOrder: item.displayOrder },
        {
          where: { id: item.id },
          transaction,
        }
      )
    );
    return Promise.all(updates);
  }
}

export default VacancyRepository;
