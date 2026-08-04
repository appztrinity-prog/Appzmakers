import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { FORM_STATUS } from '../../constants/index.js';

class Quotation extends BaseModel {
  static initModel(sequelize) {
    Quotation.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        assignedAdminId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'assigned_admin_id',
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
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        company: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        projectType: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'project_type',
        },
        budgetRange: {
          type: DataTypes.STRING(100),
          allowNull: true,
          field: 'budget_range',
        },
        timeline: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        srsFilePath: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'srs_file_path',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(FORM_STATUS)),
          allowNull: false,
          defaultValue: FORM_STATUS.NEW,
        },
        quotedAmount: {
          type: DataTypes.DECIMAL(12, 2),
          allowNull: true,
          field: 'quoted_amount',
        },
        notes: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: 'Quotation',
        tableName: 'quotations',
        ...BaseModel.baseOptions(),
        indexes: [
          { fields: ['assigned_admin_id'] },
          { fields: ['status'] },
          { fields: ['email'] },
        ],
      }
    );
    return Quotation;
  }

  static associate(models) {
    Quotation.belongsTo(models.Admin, {
      foreignKey: 'assigned_admin_id',
      as: 'assignedAdmin',
    });
  }
}

export default Quotation;
