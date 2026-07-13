import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { PUBLISH_STATUS } from '../../constants/index.js';

class Blog extends BaseModel {
  static initModel(sequelize) {
    Blog.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        categoryId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'category_id',
        },
        authorId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'author_id',
        },
        title: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: true,
        },
        excerpt: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        content: {
          type: DataTypes.TEXT('long'),
          allowNull: true,
        },
        featuredImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'featured_image',
        },
        tags: {
          type: DataTypes.JSON,
          allowNull: true,
        },
        status: {
          type: DataTypes.ENUM(...Object.values(PUBLISH_STATUS)),
          allowNull: false,
          defaultValue: PUBLISH_STATUS.DRAFT,
        },
        publishedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'published_at',
        },
        views: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
        },
        metaTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'meta_title',
        },
        metaDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'meta_description',
        },
        metaKeywords: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'meta_keywords',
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
          { fields: ['published_at'] },
        ],
      }
    );
    return Blog;
  }

  static associate(models) {
    Blog.belongsTo(models.BlogCategory, {
      foreignKey: 'category_id',
      as: 'category',
    });
    Blog.belongsTo(models.Admin, {
      foreignKey: 'author_id',
      as: 'author',
    });
  }
}

export default Blog;
