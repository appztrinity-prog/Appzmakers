import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { PRODUCT_STATUS } from '../../constants/index.js';

/**
 * Product Model — software products showcased by AppZ Makers.
 * Soft-deleted via paranoid mode.
 */
class Product extends BaseModel {
  static initModel(sequelize) {
    Product.init(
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
            name: 'products_slug_unique',
            msg: 'Slug must be unique',
          },
        },
        shortDescription: {
          type: DataTypes.STRING(500),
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
        category: {
          type: DataTypes.STRING(100),
          allowNull: true,
          defaultValue: 'General',
        },
        logo: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        thumbnail: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        bannerImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'banner_image',
        },
        galleryImages: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'gallery_images',
        },
        clients: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        relatedServices: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'related_services',
        },
        technologies: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        features: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        platforms: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        liveDemoUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'live_demo_url',
        },
        githubUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'github_url',
        },
        documentationUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'documentation_url',
        },
        videoUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'video_url',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(PRODUCT_STATUS)),
          allowNull: false,
          defaultValue: PRODUCT_STATUS.DRAFT,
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
        modelName: 'Product',
        tableName: 'products',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['is_featured'] },
          { fields: ['category'] },
          { fields: ['display_order'] },
          { fields: ['slug'], unique: true, name: 'products_slug_unique' },
        ],
      }
    );

    return Product;
  }

  static associate(models) {
    Product.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    Product.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
    Product.hasMany(models.CaseStudy, {
      foreignKey: 'productId',
      as: 'caseStudies',
    });
  }
}

export default Product;
