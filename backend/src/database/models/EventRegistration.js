import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { EVENT_REGISTRATION_STATUS } from '../../constants/index.js';

/**
 * EventRegistration — public registrations for events.
 */
class EventRegistration extends BaseModel {
  static initModel(sequelize) {
    EventRegistration.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        eventId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'event_id',
        },
        fullName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'full_name',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
          validate: {
            isEmail: { msg: 'Must be a valid email address' },
          },
        },
        phone: {
          type: DataTypes.STRING(30),
          allowNull: true,
        },
        company: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        designation: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        status: {
          type: DataTypes.ENUM(...Object.values(EVENT_REGISTRATION_STATUS)),
          allowNull: false,
          defaultValue: EVENT_REGISTRATION_STATUS.CONFIRMED,
        },
        registeredAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
          field: 'registered_at',
        },
      },
      {
        sequelize,
        modelName: 'EventRegistration',
        tableName: 'event_registrations',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['event_id'] },
          { fields: ['email'] },
          { fields: ['status'] },
          {
            unique: true,
            fields: ['event_id', 'email'],
            name: 'event_registration_email_unique',
          },
        ],
      }
    );

    return EventRegistration;
  }

  static associate(models) {
    EventRegistration.belongsTo(models.Event, {
      foreignKey: 'eventId',
      as: 'event',
    });
  }
}

export default EventRegistration;
