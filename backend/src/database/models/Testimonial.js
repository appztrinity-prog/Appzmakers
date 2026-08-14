import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { TESTIMONIAL_STATUS, TESTIMONIAL_TYPE } from '../../constants/index.js';

/**
 * Testimonial Model — client feedback and success stories.
 * Soft-deleted via paranoid mode.
 */
class Testimonial extends BaseModel {
  static initModel(sequelize) {
    Testimonial.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        clientName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'client_name',
          validate: {
            notEmpty: { msg: 'Client name is required' },
          },
        },
        designation: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        experience: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        companyName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'company_name',
          validate: {
            notEmpty: { msg: 'Company name is required' },
          },
        },
        companyLogo: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'company_logo',
        },
        clientPhoto: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'client_photo',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: true,
        },
        phone: {
          type: DataTypes.STRING(30),
          allowNull: true,
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        projectName: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'project_name',
        },
        serviceId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'service_id',
        },
        caseStudyId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'case_study_id',
        },
        rating: {
          type: DataTypes.TINYINT.UNSIGNED,
          allowNull: false,
          validate: {
            min: { args: [1], msg: 'Rating must be at least 1' },
            max: { args: [5], msg: 'Rating must be at most 5' },
          },
        },
        title: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        testimonial: {
          type: DataTypes.TEXT,
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Testimonial is required' },
          },
        },
        videoUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'video_url',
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
        isVerified: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_verified',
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
        status: {
          type: DataTypes.ENUM(...Object.values(TESTIMONIAL_STATUS)),
          allowNull: false,
          defaultValue: TESTIMONIAL_STATUS.PENDING,
        },
        testimonialType: {
          type: DataTypes.ENUM(...Object.values(TESTIMONIAL_TYPE)),
          allowNull: false,
          defaultValue: TESTIMONIAL_TYPE.CLIENT,
          field: 'testimonial_type',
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
        approvedBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'approved_by',
        },
        approvedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'approved_at',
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
        modelName: 'Testimonial',
        tableName: 'testimonials',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['service_id'] },
          { fields: ['case_study_id'] },
          { fields: ['status'] },
          { fields: ['is_featured'] },
          { fields: ['is_verified'] },
          { fields: ['rating'] },
          { fields: ['display_order'] },
          { fields: ['country'] },
          { fields: ['testimonial_type'] },
        ],
      }
    );

    return Testimonial;
  }

  static associate(models) {
    Testimonial.belongsTo(models.Service, {
      foreignKey: 'serviceId',
      as: 'service',
    });
    Testimonial.belongsTo(models.CaseStudy, {
      foreignKey: 'caseStudyId',
      as: 'caseStudy',
    });
    Testimonial.belongsTo(models.Admin, {
      foreignKey: 'approvedBy',
      as: 'approver',
    });
    Testimonial.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    Testimonial.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
  }
}

export default Testimonial;
