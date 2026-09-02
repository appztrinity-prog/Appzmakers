import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class TeamRepository extends BaseRepository {
  constructor() {
    const { Team } = getModels();
    super(Team);
  }

  async findBySlug(slug, options = {}) {
    const { where: extraWhere, ...rest } = options;
    return this.findOne({
      ...rest,
      where: { slug, ...extraWhere },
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
    status,
    section,
    page = 1,
    limit = 50,
    sort = 'display_order',
    order = 'ASC',
    includeMembers = false,
    includeRelations = false,
  } = {}) {
    const { TeamMember, CaseStudy, Service } = getModels();
    const where = {};

    if (status) {
      where.status = status;
    }

    if (section) {
      where.section = section;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      const searchConditions = [
        { name: { [Op.like]: term } },
        { description: { [Op.like]: term } },
        { slug: { [Op.like]: term } },
        { leadName: { [Op.like]: term } },
        { leadPosition: { [Op.like]: term } },
        { '$members.fullName$': { [Op.like]: term } },
        { '$members.designation$': { [Op.like]: term } },
      ];
      where[Op.or] = searchConditions;
    }

    const sortMap = {
      display_order: 'display_order',
      displayorder: 'display_order',
      name: 'name',
      status: 'status',
      created_at: 'created_at',
      createdat: 'created_at',
    };
    const key = String(sort || 'display_order')
      .replace(/([a-z])([A-Z])/g, '$1_$2')
      .toLowerCase()
      .replace(/-/g, '_');
    const sortField =
      sortMap[key] || sortMap[key.replace(/_/g, '')] || 'display_order';
    const sortDir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (parsedPage - 1) * parsedLimit;

    const options = {
      where,
      order: [
        [sortField, sortDir],
        ['id', 'ASC'],
      ],
      limit: parsedLimit,
      offset,
      distinct: true,
      subQuery: false,
    };

    if (includeRelations || (search && String(search).trim())) {
      options.include = [
        {
          model: TeamMember,
          as: 'members',
          required: false,
          attributes: [
            'id',
            'fullName',
            'designation',
            'displayOrder',
            'status',
            'profileImage',
          ],
        },
        {
          model: CaseStudy,
          as: 'caseStudies',
          required: false,
          attributes: ['id', 'title', 'slug', 'status'],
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
    } else if (includeMembers) {
      options.include = [
        {
          model: TeamMember,
          as: 'members',
          required: false,
          where: status ? { status } : undefined,
        },
      ];
    }

    const { rows, count } = await this.findAndCountAll(options);
    return {
      rows,
      count,
      page: parsedPage,
      limit: parsedLimit,
    };
  }
}

export default TeamRepository;
