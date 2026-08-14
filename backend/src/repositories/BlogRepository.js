import { Op } from 'sequelize';
import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';
import { slugify } from '../utils/slugify.js';
import { BLOG_STATUS } from '../constants/index.js';

class BlogRepository extends BaseRepository {
  constructor() {
    const { Blog } = getModels();
    super(Blog);
  }

  getDefaultIncludes() {
    const { BlogCategory, Admin, BlogTag } = getModels();
    return [
      {
        model: BlogCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug', 'status'],
        required: false,
      },
      {
        model: Admin,
        as: 'author',
        attributes: ['id', 'fullName', 'email', 'profileImage'],
        required: false,
      },
      {
        model: BlogTag,
        as: 'tags',
        attributes: ['id', 'name', 'slug'],
        through: { attributes: [] },
        required: false,
      },
    ];
  }

  async findBySlug(slug, options = {}) {
    const { where: extraWhere, include, ...rest } = options;
    return this.findOne({
      ...rest,
      where: { slug, ...extraWhere },
      include: include ?? this.getDefaultIncludes(),
    });
  }

  async findByIdWithRelations(id) {
    return this.findById(id, {
      include: this.getDefaultIncludes(),
    });
  }

  async slugExists(slug, excludeId = null) {
    const where = { slug };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const count = await this.count({ where, paranoid: false });
    return count > 0;
  }

  async findOrCreateTags(tagNames = [], transaction = null) {
    const { BlogTag } = getModels();
    const tags = [];
    const uniqueNames = [
      ...new Set(
        (tagNames || [])
          .map((t) => String(t || '').trim())
          .filter(Boolean)
      ),
    ];

    for (const name of uniqueNames) {
      const slug = slugify(name);
      const [tag] = await BlogTag.findOrCreate({
        where: { slug },
        defaults: { name, slug },
        transaction,
        paranoid: false,
      });
      if (tag.deletedAt) {
        await tag.restore({ transaction });
        await tag.update({ name }, { transaction });
      }
      tags.push(tag);
    }

    return tags;
  }

  async syncTags(blog, tagNames = [], transaction = null) {
    const tags = await this.findOrCreateTags(tagNames, transaction);
    await blog.setTags(tags, { transaction });
    return tags;
  }

  async incrementViewCount(id) {
    await this.model.increment('viewCount', { where: { id } });
  }

  /**
   * Promote due scheduled posts to published (lazy cron alternative).
   */
  async promoteDueScheduled() {
    const now = new Date();
    await this.model.update(
      { status: BLOG_STATUS.PUBLISHED },
      {
        where: {
          status: BLOG_STATUS.SCHEDULED,
          publishedAt: { [Op.lte]: now },
        },
      }
    );
  }

  buildPublicVisibilityWhere() {
    const now = new Date();
    return {
      [Op.or]: [
        {
          status: BLOG_STATUS.PUBLISHED,
          [Op.or]: [
            { publishedAt: null },
            { publishedAt: { [Op.lte]: now } },
          ],
        },
        {
          status: BLOG_STATUS.SCHEDULED,
          publishedAt: { [Op.lte]: now },
        },
      ],
    };
  }

  async search({
    search,
    categoryId,
    category,
    authorId,
    tag,
    keyword,
    status,
    isFeatured,
    publicOnly = false,
    page = 1,
    limit = 10,
    sort = 'newest',
    order = 'DESC',
  } = {}) {
    if (publicOnly) {
      await this.promoteDueScheduled();
    }

    const where = {};
    const andConditions = [];

    if (publicOnly) {
      andConditions.push(this.buildPublicVisibilityWhere());
    } else if (status) {
      where.status = status;
    }

    if (categoryId) {
      where.categoryId = parseInt(categoryId, 10);
    }

    if (authorId) {
      where.authorId = parseInt(authorId, 10);
    }

    if (isFeatured !== undefined && isFeatured !== null && isFeatured !== '') {
      where.isFeatured =
        isFeatured === true ||
        isFeatured === 'true' ||
        isFeatured === '1' ||
        isFeatured === 1;
    }

    if (category && String(category).trim()) {
      const term = `%${String(category).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { '$category.name$': { [Op.like]: term } },
          { '$category.slug$': { [Op.like]: term } },
        ],
      });
    }

    const searchTerm = (search || keyword || '').trim();
    if (searchTerm) {
      const term = `%${searchTerm}%`;
      andConditions.push({
        [Op.or]: [
          { title: { [Op.like]: term } },
          { excerpt: { [Op.like]: term } },
          { content: { [Op.like]: term } },
          { seoKeywords: { [Op.like]: term } },
          { seoTitle: { [Op.like]: term } },
          { '$category.name$': { [Op.like]: term } },
          { '$author.full_name$': { [Op.like]: term } },
          { '$tags.name$': { [Op.like]: term } },
        ],
      });
    }

    if (tag && String(tag).trim()) {
      const tagTerm = `%${String(tag).trim()}%`;
      andConditions.push({
        [Op.or]: [
          { '$tags.name$': { [Op.like]: tagTerm } },
          { '$tags.slug$': { [Op.like]: tagTerm } },
        ],
      });
    }

    if (andConditions.length > 0) {
      where[Op.and] = andConditions;
    }

    const sortKey = String(sort || 'newest').toLowerCase();
    let orderClause;

    if (sortKey === 'newest') {
      orderClause = [
        ['published_at', 'DESC'],
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ];
    } else if (sortKey === 'oldest') {
      orderClause = [
        ['published_at', 'ASC'],
        ['created_at', 'ASC'],
        ['id', 'ASC'],
      ];
    } else if (sortKey === 'most_viewed' || sortKey === 'mostviewed') {
      orderClause = [
        ['view_count', 'DESC'],
        ['id', 'DESC'],
      ];
    } else if (sortKey === 'featured') {
      orderClause = [
        ['is_featured', 'DESC'],
        ['display_order', 'ASC'],
        ['published_at', 'DESC'],
        ['id', 'DESC'],
      ];
    } else {
      const sortMap = {
        display_order: 'display_order',
        displayorder: 'display_order',
        title: 'title',
        status: 'status',
        view_count: 'view_count',
        viewcount: 'view_count',
        published_at: 'published_at',
        publishedat: 'published_at',
        created_at: 'created_at',
        createdat: 'created_at',
      };
      const key = sortKey.replace(/-/g, '_');
      const sortField =
        sortMap[key] || sortMap[key.replace(/_/g, '')] || 'created_at';
      const sortDir = String(order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
      orderClause = [
        [sortField, sortDir],
        ['id', 'ASC'],
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (parsedPage - 1) * parsedLimit;

    const { rows, count } = await this.findAndCountAll({
      where,
      include: this.getDefaultIncludes(),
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

  async findRelated(blog, { limit = 4 } = {}) {
    if (!blog) return [];

    const tagIds = (blog.tags || []).map((t) => t.id).filter(Boolean);
    const orConditions = [];

    if (blog.categoryId) {
      orConditions.push({ categoryId: blog.categoryId });
    }

    if (tagIds.length > 0) {
      orConditions.push({ '$tags.id$': { [Op.in]: tagIds } });
    }

    if (orConditions.length === 0) {
      return [];
    }

    const rows = await this.model.findAll({
      where: {
        id: { [Op.ne]: blog.id },
        [Op.and]: [this.buildPublicVisibilityWhere(), { [Op.or]: orConditions }],
      },
      include: this.getDefaultIncludes(),
      order: [
        ['is_featured', 'DESC'],
        ['published_at', 'DESC'],
        ['view_count', 'DESC'],
      ],
      limit,
      subQuery: false,
      distinct: true,
    });

    return rows;
  }
}

export default BlogRepository;
