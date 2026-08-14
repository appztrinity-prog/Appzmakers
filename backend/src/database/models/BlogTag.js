import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * BlogTag — reusable tags for blogs.
 */
class BlogTag extends BaseModel {
  static initModel(sequelize) {
    BlogTag.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: {
            name: 'blog_tags_slug_unique',
            msg: 'Slug must be unique',
          },
        },
      },
      {
        sequelize,
        modelName: 'BlogTag',
        tableName: 'blog_tags',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          {
            fields: ['slug'],
            unique: true,
            name: 'blog_tags_slug_unique',
          },
        ],
      }
    );

    return BlogTag;
  }

  static associate(models) {
    BlogTag.belongsToMany(models.Blog, {
      through: models.BlogTagMap,
      foreignKey: 'tagId',
      otherKey: 'blogId',
      as: 'blogs',
    });
  }
}

export default BlogTag;
