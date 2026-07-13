import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { FORM_STATUS } from '../../constants/index.js';

class Consultation extends BaseModel {
  static initModel(sequelize) {
    Consultation.init(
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
        serviceInterest: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'service_interest',
        },
        budget: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        preferredDate: {
          type: DataTypes.DATEONLY,
          allowNull: true,
          field: 'preferred_date',
        },
        message: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        status: {
          type: DataTypes.ENUM(...Object.values(FORM_STATUS)),
          allowNull: false,
          defaultValue: FORM_STATUS.NEW,
        },
        notes: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: 'Consultation',
        tableName: 'consultations',
        ...BaseModel.baseOptions(),
        indexes: [
          { fields: ['service_id'] },
          { fields: ['assigned_admin_id'] },
          { fields: ['status'] },
          { fields: ['email'] },
        ],
      }
    );
    return Consultation;
  }

  static associate(models) {
    Consultation.belongsTo(models.Service, {
      foreignKey: 'service_id',
      as: 'service',
    });
    Consultation.belongsTo(models.Admin, {
      foreignKey: 'assigned_admin_id',
      as: 'assignedAdmin',
    });
  }
}

export default Consultation;
