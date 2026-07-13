import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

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
