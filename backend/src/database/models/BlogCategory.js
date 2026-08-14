import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { BLOG_CATEGORY_STATUS } from '../../constants/index.js';

/**
 * BlogCategory — news, tutorials, AI, cloud, insights, etc.
 */
class BlogCategory extends BaseModel {
  static initModel(sequelize) {
    BlogCategory.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING(150),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Category name is required' },
          },
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: {
            name: 'blog_categories_slug_unique',
            msg: 'Slug must be unique',
          },
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(BLOG_CATEGORY_STATUS)),
          allowNull: false,
          defaultValue: BLOG_CATEGORY_STATUS.ACTIVE,
        },
      },
      {
        sequelize,
        modelName: 'BlogCategory',
        tableName: 'blog_categories',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['display_order'] },
          {
            fields: ['slug'],
            unique: true,
            name: 'blog_categories_slug_unique',
          },
        ],
      }
    );

    return BlogCategory;
  }

  static associate(models) {
    BlogCategory.hasMany(models.Blog, {
      foreignKey: 'categoryId',
      as: 'blogs',
    });
  }
}

export default BlogCategory;
