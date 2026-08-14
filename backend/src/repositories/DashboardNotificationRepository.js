import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import logger from '../utils/logger.js';

class DashboardNotificationRepository extends BaseRepository {
  constructor() {
    const { DashboardNotification } = getModels();
    super(DashboardNotification);
  }

  async createNotification(payload) {
    try {
      return await this.create(payload);
    } catch (error) {
      logger.error('Failed to create dashboard notification:', error.message);
      return null;
    }
  }

  async listRecent({ limit = 20, unreadOnly = false } = {}) {
    const where = {};
    if (unreadOnly) where.isRead = false;
    return this.findAll({
      where,
      order: [['created_at', 'DESC']],
      limit: Math.min(100, Math.max(1, parseInt(limit, 10) || 20)),
    });
  }

  async markRead(id) {
    const record = await this.findById(id);
    if (!record) return null;
    await record.update({ isRead: true });
    return record;
  }
}

export default DashboardNotificationRepository;
