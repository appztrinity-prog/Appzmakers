import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { EMPLOYMENT_TYPE } from '../../constants/index.js';

class Career extends BaseModel {
  static initModel(sequelize) {
    Career.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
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
        department: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        location: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        employmentType: {
          type: DataTypes.ENUM(...Object.values(EMPLOYMENT_TYPE)),
          allowNull: false,
          defaultValue: EMPLOYMENT_TYPE.FULL_TIME,
          field: 'employment_type',
        },
        experienceLevel: {
          type: DataTypes.STRING(50),
          allowNull: true,
          field: 'experience_level',
        },
        description: {
          type: DataTypes.TEXT('long'),
          allowNull: true,
        },
        requirements: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        responsibilities: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        salaryRange: {
          type: DataTypes.STRING(100),
          allowNull: true,
          field: 'salary_range',
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_active',
        },
        applicationDeadline: {
          type: DataTypes.DATEONLY,
          allowNull: true,
          field: 'application_deadline',
        },
        sortOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'sort_order',
        },
      },
      {
        sequelize,
        modelName: 'Career',
        tableName: 'careers',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['is_active'] },
          { fields: ['department'] },
        ],
      }
    );
    return Career;
  }

  static associate(models) {
    Career.hasMany(models.JobApplication, {
      foreignKey: 'career_id',
      as: 'applications',
    });
  }
}

export default Career;
