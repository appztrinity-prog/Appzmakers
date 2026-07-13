import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { PUBLISH_STATUS } from '../../constants/index.js';

class Event extends BaseModel {
  static initModel(sequelize) {
    Event.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: true,
        },
        description: {
          type: DataTypes.TEXT('long'),
          allowNull: true,
        },
        location: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        venue: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        eventDate: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'event_date',
        },
        endDate: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'end_date',
        },
        featuredImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'featured_image',
        },
        registrationUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'registration_url',
        },
        isFeatured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_featured',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(PUBLISH_STATUS)),
          allowNull: false,
          defaultValue: PUBLISH_STATUS.DRAFT,
        },
        metaTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'meta_title',
        },
        metaDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'meta_description',
        },
      },
      {
        sequelize,
        modelName: 'Event',
        tableName: 'events',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['event_date'] },
          { fields: ['status'] },
          { fields: ['is_featured'] },
        ],
      }
    );
    return Event;
  }

  static associate() {}
}

export default Event;
