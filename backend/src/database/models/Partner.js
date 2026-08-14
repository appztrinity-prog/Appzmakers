import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { PARTNER_STATUS } from '../../constants/index.js';

class Partner extends BaseModel {
  static initModel(sequelize) {
    Partner.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING(200),
          allowNull: false,
          validate: { notEmpty: { msg: 'Name is required' } },
        },
        category: {
          type: DataTypes.STRING(120),
          allowNull: true,
        },
        logo: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        website: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(PARTNER_STATUS)),
          allowNull: false,
          defaultValue: PARTNER_STATUS.ACTIVE,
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
        modelName: 'Partner',
        tableName: 'partners',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [{ fields: ['status'] }, { fields: ['display_order'] }],
      }
    );
    return Partner;
  }

  static associate(models) {
    Partner.belongsTo(models.Admin, { foreignKey: 'createdBy', as: 'creator' });
    Partner.belongsTo(models.Admin, { foreignKey: 'updatedBy', as: 'updater' });
  }
}

export default Partner;
