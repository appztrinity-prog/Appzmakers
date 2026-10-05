import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import {
  PRODUCT_REQUEST_TYPE,
  PRODUCT_REQUEST_STATUS,
} from '../../constants/index.js';

class ProductRequest extends BaseModel {
  static initModel(sequelize) {
    ProductRequest.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        requestNumber: {
          type: DataTypes.STRING(30),
          allowNull: false,
          unique: true,
          field: 'request_number',
        },
        requestType: {
          type: DataTypes.ENUM(...Object.values(PRODUCT_REQUEST_TYPE)),
          allowNull: false,
          field: 'request_type',
        },
        productId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'product_id',
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: false,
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
          type: DataTypes.STRING(30),
          allowNull: false,
        },
        companyDetails: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: 'company_details',
        },
        address: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        emailVerified: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'email_verified',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(PRODUCT_REQUEST_STATUS)),
          allowNull: false,
          defaultValue: PRODUCT_REQUEST_STATUS.SUBMITTED,
        },
        adminRemarks: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'admin_remarks',
        },
      },
      {
        sequelize,
        modelName: 'ProductRequest',
        tableName: 'product_requests',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['request_number'] },
          { fields: ['request_type'] },
          { fields: ['product_id'] },
          { fields: ['status'] },
          { fields: ['email'] },
          { fields: ['created_at'] },
        ],
      }
    );
    return ProductRequest;
  }

  static associate(models) {
    ProductRequest.belongsTo(models.Product, {
      foreignKey: 'productId',
      as: 'product',
    });
  }
}

export default ProductRequest;
