import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { PUBLISH_STATUS } from '../../constants/index.js';

class Testimonial extends BaseModel {
  static initModel(sequelize) {
    Testimonial.init(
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
        caseStudyId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'case_study_id',
        },
        clientName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'client_name',
        },
        clientDesignation: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'client_designation',
        },
        clientCompany: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'client_company',
        },
        content: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        rating: {
          type: DataTypes.TINYINT.UNSIGNED,
          allowNull: true,
          validate: { min: 1, max: 5 },
        },
        avatar: {
          type: DataTypes.STRING(500),
          allowNull: true,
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
          defaultValue: PUBLISH_STATUS.PUBLISHED,
        },
      },
      {
        sequelize,
        modelName: 'Testimonial',
        tableName: 'testimonials',
        ...BaseModel.baseOptions(),
        indexes: [
          { fields: ['service_id'] },
          { fields: ['case_study_id'] },
          { fields: ['is_featured'] },
        ],
      }
    );
    return Testimonial;
  }

  static associate(models) {
    Testimonial.belongsTo(models.Service, {
      foreignKey: 'service_id',
      as: 'service',
    });
    Testimonial.belongsTo(models.CaseStudy, {
      foreignKey: 'case_study_id',
      as: 'caseStudy',
    });
  }
}

export default Testimonial;
