import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class ServiceSubcategoryRepository extends BaseRepository {
  constructor() {
    const { ServiceSubcategory } = getModels();
    super(ServiceSubcategory);
  }

  async slugExistsInCategory(categoryId, slug, excludeId = null) {
    const where = { categoryId, slug };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    const count = await this.count({ where });
    return count > 0;
  }

  async findByCategoryAndSlug(categoryId, slug, options = {}) {
    return this.findOne({
      ...options,
      where: { categoryId, slug, ...(options.where || {}) },
    });
  }
}

export default ServiceSubcategoryRepository;
