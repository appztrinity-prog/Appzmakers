import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { PUBLISH_STATUS } from '../../constants/index.js';

class CaseStudy extends BaseModel {
  static initModel(sequelize) {
    CaseStudy.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        serviceId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'service_id',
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
        clientName: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'client_name',
        },
        industry: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        challenge: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        solution: {
          type: DataTypes.TEXT('long'),
          allowNull: true,
        },
        results: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        featuredImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'featured_image',
        },
        gallery: {
          type: DataTypes.JSON,
          allowNull: true,
        },
        technologies: {
          type: DataTypes.JSON,
          allowNull: true,
        },
        projectUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'project_url',
        },
        isFeatured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_featured',
        },
        sortOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'sort_order',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(PUBLISH_STATUS)),
          allowNull: false,
          defaultValue: PUBLISH_STATUS.DRAFT,
        },
        metaTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'meta_title',
        },
        metaDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'meta_description',
        },
        metaKeywords: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'meta_keywords',
        },
      },
      {
        sequelize,
        modelName: 'CaseStudy',
        tableName: 'case_studies',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['service_id'] },
          { fields: ['status'] },
          { fields: ['is_featured'] },
        ],
      }
    );
    return CaseStudy;
  }

  static associate(models) {
    CaseStudy.belongsTo(models.Service, {
      foreignKey: 'service_id',
      as: 'service',
    });
    CaseStudy.hasMany(models.Testimonial, {
      foreignKey: 'case_study_id',
      as: 'testimonials',
    });
  }
}

export default CaseStudy;
