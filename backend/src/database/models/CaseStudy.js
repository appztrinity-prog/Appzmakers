import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { CASE_STUDY_STATUS } from '../../constants/index.js';

/**
 * CaseStudy Model — completed client projects showcased by AppZ Makers.
 * Soft-deleted via paranoid mode.
 */
class CaseStudy extends BaseModel {
  static initModel(sequelize) {
    CaseStudy.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING(255),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Title is required' },
          },
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: {
            name: 'case_studies_slug_unique',
            msg: 'Slug must be unique',
          },
        },
        clientName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'client_name',
          validate: {
            notEmpty: { msg: 'Client name is required' },
          },
        },
        clientLogo: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'client_logo',
        },
        industry: {
          type: DataTypes.STRING(100),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Industry is required' },
          },
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        projectDuration: {
          type: DataTypes.STRING(100),
          allowNull: true,
          field: 'project_duration',
        },
        projectType: {
          type: DataTypes.STRING(100),
          allowNull: true,
          field: 'project_type',
        },
        serviceId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'service_id',
        },
        productId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'product_id',
        },
        shortDescription: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: 'short_description',
          validate: {
            notEmpty: { msg: 'Short description is required' },
          },
        },
        challenge: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        solution: {
          type: DataTypes.TEXT('long'),
          allowNull: true,
        },
        implementation: {
          type: DataTypes.TEXT('long'),
          allowNull: true,
        },
        result: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        galleryImages: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'gallery_images',
        },
        coverImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'cover_image',
        },
        bannerImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'banner_image',
        },
        technologies: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        projectFeatures: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'project_features',
        },
        projectStatistics: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: {},
          field: 'project_statistics',
        },
        testimonial: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        clientWebsite: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'client_website',
        },
        videoUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'video_url',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(CASE_STUDY_STATUS)),
          allowNull: false,
          defaultValue: CASE_STUDY_STATUS.DRAFT,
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
        modelName: 'CaseStudy',
        tableName: 'case_studies',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['service_id'] },
          { fields: ['product_id'] },
          { fields: ['status'] },
          { fields: ['is_featured'] },
          { fields: ['industry'] },
          { fields: ['display_order'] },
          { fields: ['slug'], unique: true, name: 'case_studies_slug_unique' },
        ],
      }
    );

    return CaseStudy;
  }

  static associate(models) {
    CaseStudy.belongsTo(models.Service, {
      foreignKey: 'serviceId',
      as: 'service',
    });
    CaseStudy.belongsTo(models.Product, {
      foreignKey: 'productId',
      as: 'product',
    });
    CaseStudy.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    CaseStudy.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
    CaseStudy.hasMany(models.Testimonial, {
      foreignKey: 'caseStudyId',
      as: 'testimonials',
    });
    CaseStudy.belongsToMany(models.TeamMember, {
      through: models.TeamMemberCaseStudy,
      foreignKey: 'caseStudyId',
      otherKey: 'teamMemberId',
      as: 'teamMembers',
    });
    CaseStudy.belongsToMany(models.Team, {
      through: models.TeamCaseStudy,
      foreignKey: 'caseStudyId',
      otherKey: 'teamId',
      as: 'teams',
    });
  }
}

export default CaseStudy;
