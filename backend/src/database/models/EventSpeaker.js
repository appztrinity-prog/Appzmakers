import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * EventSpeaker — speakers for an event.
 */
class EventSpeaker extends BaseModel {
  static initModel(sequelize) {
    EventSpeaker.init(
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
        designation: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        company: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        bio: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        photo: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        linkedin: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
      },
      {
        sequelize,
        modelName: 'EventSpeaker',
        tableName: 'event_speakers',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['event_id'] },
          { fields: ['display_order'] },
        ],
      }
    );

    return EventSpeaker;
  }

  static associate(models) {
    EventSpeaker.belongsTo(models.Event, {
      foreignKey: 'eventId',
      as: 'event',
    });
    EventSpeaker.hasMany(models.EventSchedule, {
      foreignKey: 'speakerId',
      as: 'schedules',
    });
  }
}

export default EventSpeaker;
