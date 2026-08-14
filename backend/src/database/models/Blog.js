import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { BLOG_STATUS } from '../../constants/index.js';

/**
 * Blog Model — company news, tutorials, insights, announcements.
 * Soft-deleted via paranoid mode.
 */
class Blog extends BaseModel {
  static initModel(sequelize) {
    Blog.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING(255),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Title is required' },
          },
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: {
            name: 'blogs_slug_unique',
            msg: 'Slug must be unique',
          },
        },
        excerpt: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        content: {
          type: DataTypes.TEXT('long'),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Content is required' },
          },
        },
        coverImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'cover_image',
        },
        bannerImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'banner_image',
        },
        galleryImages: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'gallery_images',
        },
        categoryId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'category_id',
        },
        authorId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'author_id',
        },
        readingTime: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 1,
          field: 'reading_time',
          comment: 'Estimated reading time in minutes',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(BLOG_STATUS)),
          allowNull: false,
          defaultValue: BLOG_STATUS.DRAFT,
        },
        isFeatured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_featured',
        },
        allowComments: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'allow_comments',
        },
        viewCount: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'view_count',
        },
        publishedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'published_at',
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        seoTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'seo_title',
        },
        seoDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'seo_description',
        },
        seoKeywords: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'seo_keywords',
        },
        canonicalUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'canonical_url',
        },
        createdBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'created_by',
        },
        updatedBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'updated_by',
        },
      },
      {
        sequelize,
        modelName: 'Blog',
        tableName: 'blogs',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['category_id'] },
          { fields: ['author_id'] },
          { fields: ['status'] },
          { fields: ['is_featured'] },
          { fields: ['published_at'] },
          { fields: ['display_order'] },
          { fields: ['view_count'] },
          { fields: ['slug'], unique: true, name: 'blogs_slug_unique' },
        ],
      }
    );

    return Blog;
  }

  static associate(models) {
    Blog.belongsTo(models.BlogCategory, {
      foreignKey: 'categoryId',
      as: 'category',
    });
    Blog.belongsTo(models.Admin, {
      foreignKey: 'authorId',
      as: 'author',
    });
    Blog.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    Blog.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
    Blog.belongsToMany(models.BlogTag, {
      through: models.BlogTagMap,
      foreignKey: 'blogId',
      otherKey: 'tagId',
      as: 'tags',
    });
  }
}

export default Blog;
