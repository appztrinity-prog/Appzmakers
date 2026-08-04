import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class WebsiteSettingRepository extends BaseRepository {
  constructor() {
    const { WebsiteSetting } = getModels();
    super(WebsiteSetting);
  }

  /**
   * Fetch the single settings row (if any).
   */
  async findSingleton() {
    return this.findOne({ order: [['id', 'ASC']] });
  }

  /**
   * Count settings rows.
   */
  async countAll() {
    return this.count();
  }
}

export default WebsiteSettingRepository;
