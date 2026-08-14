import { Op, Sequelize } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class TeamMemberRepository extends BaseRepository {
  constructor() {
    const { TeamMember } = getModels();
    super(TeamMember);
  }

  getTeamInclude() {
    const { Team } = getModels();
    return {
      model: Team,
      as: 'team',
      attributes: ['id', 'name', 'slug', 'status', 'displayOrder'],
      required: false,
    };
  }

  getCaseStudiesInclude() {
    const { CaseStudy } = getModels();
    return {
      model: CaseStudy,
      as: 'caseStudies',
      attributes: [
        'id',
        'title',
        'slug',
        'clientName',
        'industry',
        'coverImage',
        'status',
      ],
      through: { attributes: [] },
      required: false,
    };
  }

  async findByIdWithRelations(id, { withCaseStudies = true } = {}) {
    const include = [this.getTeamInclude()];
    if (withCaseStudies) {
      include.push(this.getCaseStudiesInclude());
    }
    return this.findById(id, { include });
  }

  async search({
    search,
    teamId,
    department,
    skill,
    technology,
    status,
    isFeatured,
    page = 1,
    limit = 10,
    sort = 'display_order',
    order = 'ASC',
    withCaseStudies = false,
  } = {}) {
    const where = {};
    const andConditions = [];

    if (status) {
      where.status = status;
    }

    if (teamId) {
      where.teamId = parseInt(teamId, 10);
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
          { fullName: { [Op.like]: term } },
          { designation: { [Op.like]: term } },
          { bio: { [Op.like]: term } },
          { '$team.name$': { [Op.like]: term } },
          Sequelize.where(
            Sequelize.cast(Sequelize.col('TeamMember.skills'), 'CHAR'),
            { [Op.like]: term }
          ),
          Sequelize.where(
            Sequelize.cast(Sequelize.col('TeamMember.technologies'), 'CHAR'),
            { [Op.like]: term }
          ),
        ],
      });
    }

    if (department && String(department).trim()) {
      const dept = `%${String(department).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { '$team.name$': { [Op.like]: dept } },
          { '$team.slug$': { [Op.like]: dept } },
        ],
      });
    }

    if (skill && String(skill).trim()) {
      andConditions.push(
        Sequelize.where(
          Sequelize.cast(Sequelize.col('TeamMember.skills'), 'CHAR'),
          { [Op.like]: `%${String(skill).trim()}%` }
        )
      );
    }

    if (technology && String(technology).trim()) {
      andConditions.push(
        Sequelize.where(
          Sequelize.cast(Sequelize.col('TeamMember.technologies'), 'CHAR'),
          { [Op.like]: `%${String(technology).trim()}%` }
        )
      );
    }

    if (andConditions.length > 0) {
      where[Op.and] = andConditions;
    }

    const sortMap = {
      display_order: 'display_order',
      displayorder: 'display_order',
      full_name: 'full_name',
      fullname: 'full_name',
      designation: 'designation',
      status: 'status',
      experience_years: 'experience_years',
      experienceyears: 'experience_years',
      created_at: 'created_at',
      createdat: 'created_at',
      is_featured: 'is_featured',
      isfeatured: 'is_featured',
    };
    const key = String(sort || 'display_order')
      .replace(/([a-z])([A-Z])/g, '$1_$2')
      .toLowerCase()
      .replace(/-/g, '_');
    const sortField =
      sortMap[key] || sortMap[key.replace(/_/g, '')] || 'display_order';
    const sortDir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    const include = [this.getTeamInclude()];
    if (withCaseStudies) {
      include.push(this.getCaseStudiesInclude());
    }

    const options = {
      where,
      include,
      order: [
        [sortField, sortDir],
        ['id', 'ASC'],
      ],
      limit: parsedLimit,
      offset,
      distinct: true,
      subQuery: false,
    };

    const { rows, count } = await this.findAndCountAll(options);
    return {
      rows,
      count,
      page: parsedPage,
      limit: parsedLimit,
    };
  }

  async syncCaseStudies(member, caseStudyIds = [], transaction = null) {
    if (!Array.isArray(caseStudyIds)) return;
    const ids = [
      ...new Set(
        caseStudyIds
          .map((id) => parseInt(id, 10))
          .filter((id) => !Number.isNaN(id) && id > 0)
      ),
    ];
    await member.setCaseStudies(ids, { transaction });
  }
}

export default TeamMemberRepository;
