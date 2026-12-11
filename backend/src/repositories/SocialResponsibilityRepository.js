import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { ASR_STATUS } from '../constants/index.js';
import { getPagination } from '../utils/pagination.js';

class SocialResponsibilityRepository extends BaseRepository {
  constructor() {
    const { SocialResponsibility } = getModels();
    super(SocialResponsibility);
  }

  async findBySlug(slug, { paranoid = true } = {}) {
    return this.model.findOne({ where: { slug }, paranoid });
  }

  async findByIdOrSlug(idOrSlug) {
    const raw = String(idOrSlug || '').trim();
    if (!raw) return null;
    if (/^\d+$/.test(raw)) {
      const byId = await this.findById(Number(raw));
      if (byId) return byId;
    }
    return this.findBySlug(raw);
  }

  async search({
    search,
    status,
    publicOnly = false,
    page = 1,
    limit = 20,
    sort = 'display_order',
    order = 'ASC',
  } = {}) {
    const where = {};

    if (publicOnly) {
      where.status = ASR_STATUS.ACTIVE;
    } else if (status) {
      where.status = status;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { title: { [Op.like]: term } },
        { shortDescription: { [Op.like]: term } },
        { description: { [Op.like]: term } },
      ];
    }

    const { page: p, limit: l, offset } = getPagination(page, limit);
    const dir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const sortKey = String(sort || 'display_order').toLowerCase().replace(/-/g, '_');
    const sortMap = {
      display_order: 'display_order',
      displayorder: 'display_order',
      title: 'title',
      status: 'status',
      created_at: 'created_at',
      createdat: 'created_at',
    };
    const sortField = sortMap[sortKey] || 'display_order';

    const { rows, count } = await this.findAndCountAll({
      where,
      order: [
        [sortField, dir],
        ['id', 'DESC'],
      ],
      limit: l,
      offset,
    });

    return { rows, count, page: p, limit: l };
  }
}

export default SocialResponsibilityRepository;
