import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * EventSchedule — agenda items for an event.
 */
class EventSchedule extends BaseModel {
  static initModel(sequelize) {
    EventSchedule.init(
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
        title: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        startTime: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'start_time',
        },
        endTime: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'end_time',
        },
        speakerId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'speaker_id',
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
        modelName: 'EventSchedule',
        tableName: 'event_schedules',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['event_id'] },
          { fields: ['speaker_id'] },
          { fields: ['start_time'] },
          { fields: ['display_order'] },
        ],
      }
    );

    return EventSchedule;
  }

  static associate(models) {
    EventSchedule.belongsTo(models.Event, {
      foreignKey: 'eventId',
      as: 'event',
    });
    EventSchedule.belongsTo(models.EventSpeaker, {
      foreignKey: 'speakerId',
      as: 'speaker',
    });
  }
}

export default EventSchedule;
