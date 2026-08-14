import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import {
  VACANCY_EMPLOYMENT_TYPE,
  VACANCY_WORK_MODE,
  VACANCY_STATUS,
  VACANCY_SALARY_TYPE,
} from '../../constants/index.js';

/**
 * Vacancy Model — open job positions (careers module).
 * Maps to legacy `careers` table so job_applications.career_id remains valid.
 * Soft-deleted via paranoid mode.
 */
class Vacancy extends BaseModel {
  static initModel(sequelize) {
    Vacancy.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        jobTitle: {
          type: DataTypes.STRING(255),
          allowNull: false,
          field: 'job_title',
          validate: {
            notEmpty: { msg: 'Job title is required' },
          },
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: {
            name: 'careers_slug_unique',
            msg: 'Slug must be unique',
          },
        },
        department: {
          type: DataTypes.STRING(100),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Department is required' },
          },
        },
        employmentType: {
          type: DataTypes.ENUM(...Object.values(VACANCY_EMPLOYMENT_TYPE)),
          allowNull: false,
          defaultValue: VACANCY_EMPLOYMENT_TYPE.FULL_TIME,
          field: 'employment_type',
        },
        experienceLevel: {
          type: DataTypes.STRING(50),
          allowNull: true,
          field: 'experience_level',
        },
        experienceRequired: {
          type: DataTypes.STRING(100),
          allowNull: false,
          field: 'experience_required',
          validate: {
            notEmpty: { msg: 'Experience required is required' },
          },
        },
        education: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        vacancyCount: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 1,
          field: 'vacancy_count',
        },
        location: {
          type: DataTypes.STRING(150),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Location is required' },
          },
        },
        workMode: {
          type: DataTypes.ENUM(...Object.values(VACANCY_WORK_MODE)),
          allowNull: false,
          defaultValue: VACANCY_WORK_MODE.ON_SITE,
          field: 'work_mode',
        },
        salaryType: {
          type: DataTypes.ENUM(...Object.values(VACANCY_SALARY_TYPE)),
          allowNull: false,
          defaultValue: VACANCY_SALARY_TYPE.NEGOTIABLE,
          field: 'salary_type',
        },
        minimumSalary: {
          type: DataTypes.DECIMAL(12, 2),
          allowNull: true,
          field: 'minimum_salary',
        },
        maximumSalary: {
          type: DataTypes.DECIMAL(12, 2),
          allowNull: true,
          field: 'maximum_salary',
        },
        currency: {
          type: DataTypes.STRING(10),
          allowNull: false,
          defaultValue: 'LKR',
        },
        shortDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'short_description',
        },
        jobDescription: {
          type: DataTypes.TEXT('long'),
          allowNull: true,
          field: 'job_description',
        },
        responsibilities: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        requirements: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        benefits: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        skills: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        technologies: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        applicationDeadline: {
          type: DataTypes.DATEONLY,
          allowNull: false,
          field: 'application_deadline',
        },
        joiningDate: {
          type: DataTypes.DATEONLY,
          allowNull: true,
          field: 'joining_date',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(VACANCY_STATUS)),
          allowNull: false,
          defaultValue: VACANCY_STATUS.DRAFT,
        },
        isFeatured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_featured',
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        seoTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'seo_title',
        },
        seoDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'seo_description',
        },
        seoKeywords: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'seo_keywords',
        },
        canonicalUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'canonical_url',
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
        modelName: 'Vacancy',
        tableName: 'careers',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['department'] },
          { fields: ['employment_type'] },
          { fields: ['work_mode'] },
          { fields: ['location'] },
          { fields: ['is_featured'] },
          { fields: ['display_order'] },
          { fields: ['application_deadline'] },
        ],
      }
    );
    return Vacancy;
  }

  static associate(models) {
    Vacancy.hasMany(models.JobApplication, {
      foreignKey: 'vacancyId',
      as: 'applications',
    });
    Vacancy.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    Vacancy.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
  }
}

export default Vacancy;
