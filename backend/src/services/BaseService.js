/**
 * Base Service — thin orchestration layer over repositories.
 * Extend this class in module-specific services.
 */
class BaseService {
  constructor(repository) {
    this.repository = repository;
  }

  async getAll(options = {}) {
    return this.repository.findAll(options);
  }

  async getById(id, options = {}) {
    return this.repository.findById(id, options);
  }

  async create(data, options = {}) {
    return this.repository.create(data, options);
  }

  async update(id, data, options = {}) {
    return this.repository.update(id, data, options);
  }

  async delete(id) {
    return this.repository.delete(id);
  }

  async paginate(options = {}) {
    return this.repository.findAndCountAll(options);
  }
}

export default BaseService;
