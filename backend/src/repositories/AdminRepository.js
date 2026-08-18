import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { ROLES } from '../constants/index.js';
import { getPagination } from '../utils/pagination.js';

class AdminRepository extends BaseRepository {
  constructor() {
    const { Admin } = getModels();
    super(Admin);
  }

  async findByEmail(email) {
    return this.findOne({
      where: { email: email.toLowerCase().trim() },
    });
  }

  async findManagerById(id) {
    return this.findOne({
      where: { id, role: ROLES.MANAGER },
    });
  }

  async searchManagers({
    search,
    isActive,
    status,
    page = 1,
    limit = 20,
    sort = 'created_at',
    order = 'DESC',
  } = {}) {
    const where = { role: ROLES.MANAGER };

    const activeFilter = isActive ?? status;
    if (activeFilter !== undefined && activeFilter !== null && activeFilter !== '') {
      where.isActive =
        activeFilter === true ||
        activeFilter === 'true' ||
        activeFilter === 1 ||
        activeFilter === '1' ||
        activeFilter === 'active';
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { fullName: { [Op.like]: term } },
        { email: { [Op.like]: term } },
      ];
    }

    const { page: p, limit: l, offset } = getPagination(page, limit);
    const dir = String(order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const sortKey = String(sort || 'created_at').toLowerCase().replace(/-/g, '_');
    const sortMap = {
      created_at: 'created_at',
      createdat: 'created_at',
      full_name: 'full_name',
      fullname: 'full_name',
      email: 'email',
      last_login: 'last_login',
      lastlogin: 'last_login',
    };
    const sortField = sortMap[sortKey] || 'created_at';

    const { rows, count } = await this.findAndCountAll({
      where,
      attributes: {
        exclude: ['password', 'passwordResetToken', 'passwordResetExpires'],
      },
      order: [[sortField, dir], ['id', 'DESC']],
      limit: l,
      offset,
    });

    return { rows, count, page: p, limit: l };
  }

  async findByResetToken(hashedToken) {
    return this.findOne({
      where: { passwordResetToken: hashedToken },
    });
  }

  async updateLastLogin(id) {
    return this.update(id, { lastLogin: new Date() });
  }

  async setPasswordReset(id, hashedToken, expiresAt) {
    return this.update(id, {
      passwordResetToken: hashedToken,
      passwordResetExpires: expiresAt,
    });
  }

  async clearPasswordReset(id) {
    return this.update(id, {
      passwordResetToken: null,
      passwordResetExpires: null,
    });
  }

  async updatePassword(id, hashedPassword) {
    return this.update(id, { password: hashedPassword });
  }
}

export default AdminRepository;
