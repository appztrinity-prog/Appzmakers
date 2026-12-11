import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * CountryManager — CMS-assigned managers per country (no hardcoded mapping).
 */
class CountryManager extends BaseModel {
  static initModel(sequelize) {
    CountryManager.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        countryId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'country_id',
        },
        managerName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'manager_name',
        },
        designation: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
        },
        phone: {
          type: DataTypes.STRING(30),
          allowNull: true,
        },
        whatsappNumber: {
          type: DataTypes.STRING(30),
          allowNull: true,
          field: 'whatsapp_number',
        },
        googleCalendarEmail: {
          type: DataTypes.STRING(191),
          allowNull: true,
          field: 'google_calendar_email',
        },
        profileImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'profile_image',
        },
        isPrimary: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_primary',
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_active',
        },
        availableSchedule: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'available_schedule',
        },
      },
      {
        sequelize,
        modelName: 'CountryManager',
        tableName: 'country_managers',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['country_id'] },
          { fields: ['is_active'] },
          { fields: ['is_primary'] },
          { fields: ['email'] },
        ],
      }
    );
    return CountryManager;
  }

  static associate(models) {
    CountryManager.belongsTo(models.Country, {
      foreignKey: 'countryId',
      as: 'country',
    });
    CountryManager.hasMany(models.ConsultationBooking, {
      foreignKey: 'managerId',
      as: 'consultations',
    });
  }
}

export default CountryManager;
