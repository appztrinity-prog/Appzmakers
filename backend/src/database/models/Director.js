import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { DIRECTOR_STATUS } from '../../constants/index.js';

/**
 * Director — About page executive portfolio.
 */
class Director extends BaseModel {
  static initModel(sequelize) {
    Director.init(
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
            notEmpty: { msg: 'Name is required' },
          },
        },
        designation: {
          type: DataTypes.STRING(150),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Designation is required' },
          },
        },
        tagline: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        image: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        bannerImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'banner_image',
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        biography: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        quote: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: true,
        },
        phone: {
          type: DataTypes.STRING(30),
          allowNull: true,
        },
        location: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        website: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        linkedin: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        twitter: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        facebook: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        instagram: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        youtube: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        experienceYears: {
          type: DataTypes.DECIMAL(4, 1),
          allowNull: true,
          field: 'experience_years',
        },
        education: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        experience: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        achievements: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        specialties: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(DIRECTOR_STATUS)),
          allowNull: false,
          defaultValue: DIRECTOR_STATUS.ACTIVE,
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
        modelName: 'Director',
        tableName: 'directors',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['display_order'] },
        ],
      }
    );

    return Director;
  }

  static associate(models) {
    Director.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    Director.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
  }
}

export default Director;
