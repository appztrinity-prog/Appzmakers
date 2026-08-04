import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { PUBLISH_STATUS } from '../../constants/index.js';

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
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: true,
        },
        shortDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'short_description',
        },
        description: {
          type: DataTypes.TEXT('long'),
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
        price: {
          type: DataTypes.DECIMAL(12, 2),
          allowNull: true,
        },
        currency: {
          type: DataTypes.STRING(10),
          allowNull: false,
          defaultValue: 'INR',
        },
        features: {
          type: DataTypes.JSON,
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
        modelName: 'Product',
        tableName: 'products',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['is_featured'] },
        ],
      }
    );
    return Product;
  }

  static associate() {}
}

export default Product;
