import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import {
  EVENT_TYPE,
  EVENT_MODE,
  EVENT_STATUS,
} from '../../constants/index.js';

/**
 * Event Model — workshops, webinars, conferences, meetups, launches.
 * Soft-deleted via paranoid mode.
 */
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
          validate: {
            notEmpty: { msg: 'Title is required' },
          },
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: {
            name: 'events_slug_unique',
            msg: 'Slug must be unique',
          },
        },
        shortDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'short_description',
        },
        description: {
          type: DataTypes.TEXT('long'),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Description is required' },
          },
        },
        coverImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'cover_image',
        },
        bannerImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'banner_image',
        },
        galleryImages: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
          field: 'gallery_images',
        },
        eventType: {
          type: DataTypes.ENUM(...Object.values(EVENT_TYPE)),
          allowNull: false,
          defaultValue: EVENT_TYPE.OTHER,
          field: 'event_type',
        },
        mode: {
          type: DataTypes.ENUM(...Object.values(EVENT_MODE)),
          allowNull: false,
          defaultValue: EVENT_MODE.OFFLINE,
        },
        venueName: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'venue_name',
        },
        address: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        city: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        googleMapUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'google_map_url',
        },
        meetingLink: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'meeting_link',
        },
        startDate: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'start_date',
        },
        endDate: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'end_date',
        },
        registrationDeadline: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'registration_deadline',
        },
        capacity: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
        },
        availableSeats: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'available_seats',
        },
        price: {
          type: DataTypes.DECIMAL(12, 2),
          allowNull: true,
          defaultValue: 0,
        },
        currency: {
          type: DataTypes.STRING(10),
          allowNull: false,
          defaultValue: 'INR',
        },
        organizer: {
          type: DataTypes.STRING(150),
          allowNull: true,
        },
        contactEmail: {
          type: DataTypes.STRING(191),
          allowNull: true,
          field: 'contact_email',
        },
        contactPhone: {
          type: DataTypes.STRING(30),
          allowNull: true,
          field: 'contact_phone',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(EVENT_STATUS)),
          allowNull: false,
          defaultValue: EVENT_STATUS.DRAFT,
        },
        isFeatured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_featured',
        },
        seoTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'seo_title',
        },
        seoDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'seo_description',
        },
        seoKeywords: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'seo_keywords',
        },
        canonicalUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'canonical_url',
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
        modelName: 'Event',
        tableName: 'events',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['start_date'] },
          { fields: ['end_date'] },
          { fields: ['status'] },
          { fields: ['event_type'] },
          { fields: ['mode'] },
          { fields: ['is_featured'] },
          { fields: ['slug'], unique: true, name: 'events_slug_unique' },
        ],
      }
    );

    return Event;
  }

  static associate(models) {
    Event.hasMany(models.EventSpeaker, {
      foreignKey: 'eventId',
      as: 'speakers',
    });
    Event.hasMany(models.EventSchedule, {
      foreignKey: 'eventId',
      as: 'schedules',
    });
    Event.hasMany(models.EventRegistration, {
      foreignKey: 'eventId',
      as: 'registrations',
    });
    Event.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    Event.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
  }
}

export default Event;
