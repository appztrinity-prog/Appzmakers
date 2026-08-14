import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class TestimonialRepository extends BaseRepository {
  constructor() {
    const { Testimonial } = getModels();
    super(Testimonial);
  }

  getDefaultIncludes() {
    const { Service, CaseStudy, Admin } = getModels();
    return [
      {
        model: Service,
        as: 'service',
        attributes: ['id', 'title', 'slug'],
        required: false,
      },
      {
        model: CaseStudy,
        as: 'caseStudy',
        attributes: ['id', 'title', 'slug', 'clientName'],
        required: false,
      },
      {
        model: Admin,
        as: 'approver',
        attributes: ['id', 'fullName', 'email'],
        required: false,
      },
    ];
  }

  async findByIdWithRelations(id) {
    return this.findById(id, {
      include: this.getDefaultIncludes(),
    });
  }

  async search({
    search,
    status,
    rating,
    isFeatured,
    isVerified,
    serviceId,
    caseStudyId,
    country,
    testimonialType,
    type,
    publicOnly = false,
    page = 1,
    limit = 10,
    sort = 'display_order',
    order = 'ASC',
  } = {}) {
    const where = {};
    const andConditions = [];

    if (publicOnly) {
      where.status = 'published';
    } else if (status) {
      where.status = status;
    }

    if (rating) {
      where.rating = parseInt(rating, 10);
    }

    if (serviceId) {
      where.serviceId = parseInt(serviceId, 10);
    }

    if (caseStudyId) {
      where.caseStudyId = parseInt(caseStudyId, 10);
    }

    if (country && String(country).trim()) {
      where.country = { [Op.like]: `%${String(country).trim()}%` };
    }

    const resolvedType = testimonialType || type;
    if (resolvedType && String(resolvedType).trim()) {
      where.testimonialType = String(resolvedType).trim();
    }

    if (isFeatured !== undefined && isFeatured !== null && isFeatured !== '') {
      where.isFeatured =
        isFeatured === true ||
        isFeatured === 'true' ||
        isFeatured === '1' ||
        isFeatured === 1;
    }

    if (isVerified !== undefined && isVerified !== null && isVerified !== '') {
      where.isVerified =
        isVerified === true ||
        isVerified === 'true' ||
        isVerified === '1' ||
        isVerified === 1;
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { clientName: { [Op.like]: term } },
          { companyName: { [Op.like]: term } },
          { projectName: { [Op.like]: term } },
          { country: { [Op.like]: term } },
          { title: { [Op.like]: term } },
          { testimonial: { [Op.like]: term } },
          { '$service.title$': { [Op.like]: term } },
        ],
      });
    }

    if (andConditions.length > 0) {
      where[Op.and] = andConditions;
    }

    const sortKey = String(sort || 'display_order').toLowerCase();
    let orderClause;

    if (sortKey === 'newest') {
      orderClause = [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ];
    } else if (sortKey === 'oldest') {
      orderClause = [
        ['created_at', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (
      sortKey === 'highest_rating' ||
      sortKey === 'highestrating' ||
      sortKey === 'rating'
    ) {
      orderClause = [
        ['rating', 'DESC'],
        ['display_order', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (sortKey === 'featured') {
      orderClause = [
        ['is_featured', 'DESC'],
        ['display_order', 'ASC'],
        ['id', 'ASC'],
      ];
    } else {
      const sortMap = {
        display_order: 'display_order',
        displayorder: 'display_order',
        client_name: 'client_name',
        clientname: 'client_name',
        company_name: 'company_name',
        companyname: 'company_name',
        rating: 'rating',
        status: 'status',
        created_at: 'created_at',
        createdat: 'created_at',
      };
      const key = sortKey.replace(/-/g, '_');
      const sortField =
        sortMap[key] || sortMap[key.replace(/_/g, '')] || 'display_order';
      const sortDir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
      orderClause = [
        [sortField, sortDir],
        ['id', 'ASC'],
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    // Search against service requires join (not separate)
    const include = this.getDefaultIncludes();
    if (search && String(search).trim()) {
      const { Service, CaseStudy, Admin } = getModels();
      include[0] = {
        model: Service,
        as: 'service',
        attributes: ['id', 'title', 'slug'],
        required: false,
      };
      // keep case study / approver
      include[1] = {
        model: CaseStudy,
        as: 'caseStudy',
        attributes: ['id', 'title', 'slug', 'clientName'],
        required: false,
      };
      include[2] = {
        model: Admin,
        as: 'approver',
        attributes: ['id', 'fullName', 'email'],
        required: false,
      };
    }

    const { rows, count } = await this.findAndCountAll({
      where,
      include,
      order: orderClause,
      limit: parsedLimit,
      offset,
      distinct: true,
      subQuery: false,
    });

    return {
      rows,
      count,
      page: parsedPage,
      limit: parsedLimit,
    };
  }

  async reorder(items = [], transaction = null) {
    const updates = items.map((item) =>
      this.model.update(
        { displayOrder: item.displayOrder },
        {
          where: { id: item.id },
          transaction,
        }
      )
    );
    return Promise.all(updates);
  }
}

export default TestimonialRepository;
