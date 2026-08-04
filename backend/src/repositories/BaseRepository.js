/**
 * Base Repository — common data-access patterns for Sequelize models.
 * Extend this class in module-specific repositories.
 */
class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async findAll(options = {}) {
    return this.model.findAll(options);
  }

  async findById(id, options = {}) {
    return this.model.findByPk(id, options);
  }

  async findOne(options = {}) {
    return this.model.findOne(options);
  }

  async create(data, options = {}) {
    return this.model.create(data, options);
  }

  async update(id, data, options = {}) {
    const record = await this.findById(id);
    if (!record) return null;
    return record.update(data, options);
  }

  async delete(id) {
    const record = await this.findById(id);
    if (!record) return null;
    await record.destroy();
    return record;
  }

  async findAndCountAll(options = {}) {
    return this.model.findAndCountAll(options);
  }

  async count(options = {}) {
    return this.model.count(options);
  }

  async bulkCreate(records, options = {}) {
    return this.model.bulkCreate(records, options);
  }
}

export default BaseRepository;
