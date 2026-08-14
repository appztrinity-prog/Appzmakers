import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * Junction: Blog ↔ BlogTag.
 */
class BlogTagMap extends BaseModel {
  static initModel(sequelize) {
    BlogTagMap.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        blogId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'blog_id',
        },
        tagId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'tag_id',
        },
      },
      {
        sequelize,
        modelName: 'BlogTagMap',
        tableName: 'blog_tag_maps',
        ...BaseModel.baseOptions({
          timestamps: false,
          paranoid: false,
        }),
        indexes: [
          {
            unique: true,
            fields: ['blog_id', 'tag_id'],
            name: 'blog_tag_map_unique',
          },
          { fields: ['blog_id'] },
          { fields: ['tag_id'] },
        ],
      }
    );

    return BlogTagMap;
  }

  static associate(models) {
    BlogTagMap.belongsTo(models.Blog, {
      foreignKey: 'blogId',
      as: 'blog',
    });
    BlogTagMap.belongsTo(models.BlogTag, {
      foreignKey: 'tagId',
      as: 'tag',
    });
  }
}

export default BlogTagMap;
