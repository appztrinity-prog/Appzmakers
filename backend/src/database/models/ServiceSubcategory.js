import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

class ServiceSubcategory extends BaseModel {
  static initModel(sequelize) {
    ServiceSubcategory.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        categoryId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'category_id',
        },
        name: {
          type: DataTypes.STRING(150),
          allowNull: false,
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        sortOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'sort_order',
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
        modelName: 'ServiceSubcategory',
        tableName: 'service_subcategories',
        ...BaseModel.baseOptions(),
        indexes: [
          { fields: ['category_id'] },
          {
            unique: true,
            fields: ['category_id', 'slug'],
            name: 'service_subcategories_category_slug_unique',
          },
        ],
      }
    );

    return ServiceSubcategory;
  }

  static associate(models) {
    ServiceSubcategory.belongsTo(models.ServiceCategory, {
      foreignKey: 'categoryId',
      as: 'category',
    });
    ServiceSubcategory.hasMany(models.Service, {
      foreignKey: 'subcategoryId',
      as: 'services',
    });
  }
}

export default ServiceSubcategory;
