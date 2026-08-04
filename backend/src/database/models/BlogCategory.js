import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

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
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: true,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_active',
        },
      },
      {
        sequelize,
        modelName: 'BlogCategory',
        tableName: 'blog_categories',
        ...BaseModel.baseOptions(),
      }
    );
    return BlogCategory;
  }

  static associate(models) {
    BlogCategory.hasMany(models.Blog, {
      foreignKey: 'category_id',
      as: 'blogs',
    });
  }
}

export default BlogCategory;
