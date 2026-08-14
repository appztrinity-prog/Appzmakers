import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import {
  APPLICATION_STATUS,
  INTERVIEW_MODE,
  APPLICANT_GENDER,
} from '../../constants/index.js';

/**
 * JobApplication Model — candidate applications against published vacancies.
 * Soft-deleted via paranoid mode.
 */
class JobApplication extends BaseModel {
  static initModel(sequelize) {
    JobApplication.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        vacancyId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'vacancy_id',
        },
        applicationNumber: {
          type: DataTypes.STRING(30),
          allowNull: false,
          unique: {
            name: 'job_applications_application_number_unique',
            msg: 'Application number must be unique',
          },
          field: 'application_number',
        },
        firstName: {
          type: DataTypes.STRING(100),
          allowNull: false,
          field: 'first_name',
        },
        lastName: {
          type: DataTypes.STRING(100),
          allowNull: false,
          field: 'last_name',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
        },
        phone: {
          type: DataTypes.STRING(30),
          allowNull: false,
        },
        dateOfBirth: {
          type: DataTypes.DATEONLY,
          allowNull: true,
          field: 'date_of_birth',
        },
        gender: {
          type: DataTypes.ENUM(...Object.values(APPLICANT_GENDER)),
          allowNull: true,
        },
        nationality: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        currentLocation: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'current_location',
        },
        address: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        highestQualification: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'highest_qualification',
        },
        university: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        experienceYears: {
          type: DataTypes.DECIMAL(4, 1),
          allowNull: true,
          field: 'experience_years',
        },
        currentCompany: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'current_company',
        },
        currentDesignation: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'current_designation',
        },
        expectedSalary: {
          type: DataTypes.DECIMAL(12, 2),
          allowNull: true,
          field: 'expected_salary',
        },
        currency: {
          type: DataTypes.STRING(10),
          allowNull: false,
          defaultValue: 'LKR',
        },
        noticePeriod: {
          type: DataTypes.STRING(50),
          allowNull: true,
          field: 'notice_period',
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
        languages: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        coverLetter: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'cover_letter',
        },
        resumeUrl: {
          type: DataTypes.STRING(500),
          allowNull: false,
          field: 'resume_url',
        },
        portfolioUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'portfolio_url',
        },
        githubUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'github_url',
        },
        linkedinUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'linkedin_url',
        },
        websiteUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'website_url',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(APPLICATION_STATUS)),
          allowNull: false,
          defaultValue: APPLICATION_STATUS.APPLIED,
        },
        interviewDate: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'interview_date',
        },
        interviewMode: {
          type: DataTypes.ENUM(...Object.values(INTERVIEW_MODE)),
          allowNull: true,
          field: 'interview_mode',
        },
        meetingLink: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'meeting_link',
        },
        interviewLocation: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'interview_location',
        },
        interviewer: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        interviewerNotes: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'interviewer_notes',
        },
        adminRemarks: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'admin_remarks',
        },
        rejectionReason: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'rejection_reason',
        },
        appliedAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
          field: 'applied_at',
        },
        reviewedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'reviewed_at',
        },
      },
      {
        sequelize,
        modelName: 'JobApplication',
        tableName: 'job_applications',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['vacancy_id'] },
          { fields: ['status'] },
          { fields: ['email'] },
          { fields: ['application_number'] },
          { fields: ['applied_at'] },
          { fields: ['vacancy_id', 'email'], name: 'job_applications_vacancy_email_idx' },
        ],
      }
    );
    return JobApplication;
  }

  static associate(models) {
    JobApplication.belongsTo(models.Vacancy, {
      foreignKey: 'vacancyId',
      as: 'vacancy',
    });
  }
}

export default JobApplication;
