import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

class ServiceCategory extends BaseModel {
  static initModel(sequelize) {
    ServiceCategory.init(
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
        icon: {
          type: DataTypes.STRING(255),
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
        modelName: 'ServiceCategory',
        tableName: 'service_categories',
        ...BaseModel.baseOptions(),
      }
    );
    return ServiceCategory;
  }

  static associate(models) {
    ServiceCategory.hasMany(models.Service, {
      foreignKey: 'categoryId',
      as: 'services',
    });
    ServiceCategory.hasMany(models.ServiceSubcategory, {
      foreignKey: 'categoryId',
      as: 'subcategories',
    });
  }
}

export default ServiceCategory;
