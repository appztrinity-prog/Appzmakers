import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { APPLICATION_STATUS } from '../../constants/index.js';

class JobApplication extends BaseModel {
  static initModel(sequelize) {
    JobApplication.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        careerId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'career_id',
        },
        fullName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'full_name',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
        },
        phone: {
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        resumePath: {
          type: DataTypes.STRING(500),
          allowNull: false,
          field: 'resume_path',
        },
        coverLetter: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'cover_letter',
        },
        linkedinUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'linkedin_url',
        },
        portfolioUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'portfolio_url',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(APPLICATION_STATUS)),
          allowNull: false,
          defaultValue: APPLICATION_STATUS.NEW,
        },
        notes: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: 'JobApplication',
        tableName: 'job_applications',
        ...BaseModel.baseOptions(),
        indexes: [
          { fields: ['career_id'] },
          { fields: ['status'] },
          { fields: ['email'] },
        ],
      }
    );
    return JobApplication;
  }

  static associate(models) {
    JobApplication.belongsTo(models.Career, {
      foreignKey: 'career_id',
      as: 'career',
    });
  }
}

export default JobApplication;
