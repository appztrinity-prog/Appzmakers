import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { SERVICE_STATUS } from '../../constants/index.js';

/**
 * Service Model — IT services offered by AppZ Makers.
 * Soft-deleted via paranoid mode.
 */
class Service extends BaseModel {
  static initModel(sequelize) {
    Service.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        categoryId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'category_id',
        },
        subcategoryId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'subcategory_id',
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
            name: 'services_slug_unique',
            msg: 'Slug must be unique',
          },
        },
        shortDescription: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'short_description',
        },
        description: {
          type: DataTypes.TEXT('long'),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Description is required' },
          },
        },
        icon: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        featuredImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'featured_image',
        },
        bannerImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'banner_image',
        },
        heading: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        features: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        technologies: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        keyBenefits: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'key_benefits',
        },
        idealFor: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'ideal_for',
        },
        industries: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        developmentProcess: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'development_process',
        },
        whyChooseUs: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'why_choose_us',
        },
        startingPrice: {
          type: DataTypes.DECIMAL(12, 2),
          allowNull: true,
          field: 'starting_price',
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        isFeatured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_featured',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(SERVICE_STATUS)),
          allowNull: false,
          defaultValue: SERVICE_STATUS.DRAFT,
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
        modelName: 'Service',
        tableName: 'services',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['category_id'] },
          { fields: ['subcategory_id'] },
          { fields: ['status'] },
          { fields: ['is_featured'] },
          { fields: ['display_order'] },
          { fields: ['slug'], unique: true, name: 'services_slug_unique' },
        ],
      }
    );

    return Service;
  }

  static associate(models) {
    Service.belongsTo(models.ServiceCategory, {
      foreignKey: 'categoryId',
      as: 'category',
    });
    Service.belongsTo(models.ServiceSubcategory, {
      foreignKey: 'subcategoryId',
      as: 'subcategory',
    });
    Service.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    Service.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
    Service.hasMany(models.CaseStudy, {
      foreignKey: 'serviceId',
      as: 'caseStudies',
    });
    Service.hasMany(models.Testimonial, {
      foreignKey: 'serviceId',
      as: 'testimonials',
    });
    Service.belongsToMany(models.Team, {
      through: models.TeamService,
      foreignKey: 'serviceId',
      otherKey: 'teamId',
      as: 'teams',
    });
  }
}

export default Service;
