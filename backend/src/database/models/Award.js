import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { AWARD_STATUS, AWARD_TYPE } from '../../constants/index.js';

class Award extends BaseModel {
  static initModel(sequelize) {
    Award.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING(200),
          allowNull: false,
          validate: { notEmpty: { msg: 'Title is required' } },
        },
        type: {
          type: DataTypes.ENUM(...Object.values(AWARD_TYPE)),
          allowNull: false,
          defaultValue: AWARD_TYPE.AWARD,
        },
        organization: {
          type: DataTypes.STRING(200),
          allowNull: true,
        },
        year: {
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        image: {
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
          type: DataTypes.ENUM(...Object.values(AWARD_STATUS)),
          allowNull: false,
          defaultValue: AWARD_STATUS.ACTIVE,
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
        modelName: 'Award',
        tableName: 'awards',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [{ fields: ['status'] }, { fields: ['type'] }, { fields: ['display_order'] }],
      }
    );
    return Award;
  }

  static associate(models) {
    Award.belongsTo(models.Admin, { foreignKey: 'createdBy', as: 'creator' });
    Award.belongsTo(models.Admin, { foreignKey: 'updatedBy', as: 'updater' });
  }
}

export default Award;
