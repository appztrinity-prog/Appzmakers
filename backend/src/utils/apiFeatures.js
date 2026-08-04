import { Op } from 'sequelize';

/**
 * Sequelize query feature builder (filter, search, sort, paginate)
 * Usage: new APIFeatures(Model, req.query).filter().search([...]).sort().paginate()
 */
class APIFeatures {
  constructor(model, queryString) {
    this.model = model;
    this.queryString = queryString;
    this.options = {
      where: {},
      order: [['created_at', 'DESC']],
      limit: 10,
      offset: 0,
    };
  }

  filter(excludeFields = ['page', 'limit', 'sort', 'search', 'fields']) {
    const queryObj = { ...this.queryString };
    excludeFields.forEach((field) => delete queryObj[field]);

    Object.keys(queryObj).forEach((key) => {
      const value = queryObj[key];

      if (typeof value === 'object' && value !== null) {
        const operators = {};
        Object.keys(value).forEach((op) => {
          const sequelizeOp = {
            gte: Op.gte,
            gt: Op.gt,
            lte: Op.lte,
            lt: Op.lt,
            ne: Op.ne,
            in: Op.in,
            like: Op.like,
          }[op];

          if (sequelizeOp) {
            operators[sequelizeOp] =
              op === 'in' ? value[op].split(',') : value[op];
          }
        });
        this.options.where[key] = operators;
      } else {
        this.options.where[key] = value;
      }
    });

    return this;
  }

  search(fields = []) {
    const { search } = this.queryString;
    if (search && fields.length > 0) {
      this.options.where[Op.or] = fields.map((field) => ({
        [field]: { [Op.like]: `%${search}%` },
      }));
    }
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      this.options.order = this.queryString.sort.split(',').map((field) => {
        if (field.startsWith('-')) {
          return [field.slice(1), 'DESC'];
        }
        return [field, 'ASC'];
      });
    }
    return this;
  }

  limitFields() {
    if (this.queryString.fields) {
      this.options.attributes = this.queryString.fields.split(',');
    }
    return this;
  }

  paginate() {
    const page = Math.max(1, parseInt(this.queryString.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(this.queryString.limit, 10) || 10)
    );
    this.options.limit = limit;
    this.options.offset = (page - 1) * limit;
    this.page = page;
    this.limit = limit;
    return this;
  }

  async execute() {
    const { rows, count } = await this.model.findAndCountAll(this.options);
    return {
      data: rows,
      meta: {
        total: count,
        page: this.page || 1,
        limit: this.limit || 10,
        totalPages: Math.ceil(count / (this.limit || 10)) || 1,
      },
    };
  }

  getOptions() {
    return this.options;
  }
}

export default APIFeatures;
