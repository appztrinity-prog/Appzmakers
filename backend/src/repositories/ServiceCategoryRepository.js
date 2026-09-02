import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { SERVICE_STATUS } from '../constants/index.js';

class ServiceCategoryRepository extends BaseRepository {
  constructor() {
    const { ServiceCategory } = getModels();
    super(ServiceCategory);
  }

  async findBySlug(slug, options = {}) {
    return this.findOne({
      ...options,
      where: { slug, ...(options.where || {}) },
    });
  }

  async slugExists(slug, excludeId = null) {
    const where = { slug };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    const count = await this.count({ where });
    return count > 0;
  }

  async listActiveWithServices() {
    const { Service, ServiceCategory } = getModels();
    return ServiceCategory.findAll({
      where: { isActive: true },
      order: [
        ['sortOrder', 'ASC'],
        ['id', 'ASC'],
      ],
      include: [
        {
          model: Service,
          as: 'services',
          required: false,
          where: { status: SERVICE_STATUS.ACTIVE },
          attributes: [
            'id',
            'title',
            'slug',
            'shortDescription',
            'description',
            'icon',
            'featuredImage',
            'heading',
            'features',
            'technologies',
            'keyBenefits',
            'idealFor',
            'displayOrder',
            'isFeatured',
            'status',
          ],
          separate: true,
          order: [
            ['displayOrder', 'ASC'],
            ['id', 'ASC'],
          ],
        },
      ],
    });
  }
}

export default ServiceCategoryRepository;
