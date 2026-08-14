import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * Country — CMS-managed countries for consultation routing.
 */
class Country extends BaseModel {
  static initModel(sequelize) {
    Country.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        countryName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'country_name',
        },
        countryCode: {
          type: DataTypes.STRING(10),
          allowNull: false,
          unique: true,
          field: 'country_code',
        },
        isoCode: {
          type: DataTypes.STRING(3),
          allowNull: true,
          field: 'iso_code',
        },
        timezone: {
          type: DataTypes.STRING(64),
          allowNull: false,
          defaultValue: 'UTC',
        },
        currency: {
          type: DataTypes.STRING(10),
          allowNull: false,
          defaultValue: 'USD',
        },
        language: {
          type: DataTypes.STRING(50),
          allowNull: false,
          defaultValue: 'en',
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_active',
        },
      },
      {
        sequelize,
        modelName: 'Country',
        tableName: 'countries',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['is_active'] },
          { fields: ['country_code'], unique: true },
        ],
      }
    );
    return Country;
  }

  static associate(models) {
    Country.hasMany(models.CountryManager, {
      foreignKey: 'countryId',
      as: 'managers',
    });
    Country.hasMany(models.ConsultationBooking, {
      foreignKey: 'countryId',
      as: 'consultations',
    });
  }
}

export default Country;
