import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import {
  CONSULTATION_TYPE,
  MEETING_PLATFORM,
  CONSULTATION_STATUS,
} from '../../constants/index.js';

/**
 * ConsultationBooking — global consultation booking workflow.
 * Soft-deleted via paranoid mode. Table: consultations (legacy).
 */
class ConsultationBooking extends BaseModel {
  static initModel(sequelize) {
    ConsultationBooking.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        bookingNumber: {
          type: DataTypes.STRING(30),
          allowNull: false,
          unique: {
            name: 'consultations_booking_number_unique',
            msg: 'Booking number must be unique',
          },
          field: 'booking_number',
        },
        countryId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'country_id',
        },
        managerId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'manager_id',
        },
        fullName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'full_name',
        },
        companyName: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'company_name',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
        },
        phone: {
          type: DataTypes.STRING(30),
          allowNull: false,
        },
        preferredLanguage: {
          type: DataTypes.STRING(50),
          allowNull: true,
          field: 'preferred_language',
        },
        consultationType: {
          type: DataTypes.ENUM(...Object.values(CONSULTATION_TYPE)),
          allowNull: false,
          defaultValue: CONSULTATION_TYPE.GENERAL,
          field: 'consultation_type',
        },
        projectType: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'project_type',
        },
        meetingPlatform: {
          type: DataTypes.ENUM(...Object.values(MEETING_PLATFORM)),
          allowNull: false,
          defaultValue: MEETING_PLATFORM.GOOGLE_MEET,
          field: 'meeting_platform',
        },
        preferredDate: {
          type: DataTypes.DATEONLY,
          allowNull: false,
          field: 'preferred_date',
        },
        preferredTime: {
          type: DataTypes.STRING(10),
          allowNull: false,
          field: 'preferred_time',
        },
        customerTimezone: {
          type: DataTypes.STRING(64),
          allowNull: false,
          defaultValue: 'UTC',
          field: 'customer_timezone',
        },
        convertedUtcTime: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'converted_utc_time',
        },
        meetingDuration: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 30,
          field: 'meeting_duration',
        },
        budget: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: true,
        },
        currency: {
          type: DataTypes.STRING(10),
          allowNull: false,
          defaultValue: 'USD',
        },
        projectDescription: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'project_description',
        },
        additionalNotes: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'additional_notes',
        },
        meetingLink: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'meeting_link',
        },
        googleCalendarEventId: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'google_calendar_event_id',
        },
        googleCalendarEventLink: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'google_calendar_event_link',
        },
        calendarSyncStatus: {
          type: DataTypes.ENUM('pending', 'synced', 'failed', 'skipped'),
          allowNull: false,
          defaultValue: 'pending',
          field: 'calendar_sync_status',
        },
        calendarSyncError: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'calendar_sync_error',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(CONSULTATION_STATUS)),
          allowNull: false,
          defaultValue: CONSULTATION_STATUS.PENDING,
        },
        adminRemarks: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'admin_remarks',
        },
        managerRemarks: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'manager_remarks',
        },
        customerConfirmed: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'customer_confirmed',
        },
        emailSent: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'email_sent',
        },
        managerEmailSent: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'manager_email_sent',
        },
        calendarCreated: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'calendar_created',
        },
        whatsappPrepared: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'whatsapp_prepared',
        },
      },
      {
        sequelize,
        modelName: 'ConsultationBooking',
        tableName: 'consultations',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['booking_number'] },
          { fields: ['country_id'] },
          { fields: ['manager_id'] },
          { fields: ['status'] },
          { fields: ['email'] },
          { fields: ['preferred_date'] },
          { fields: ['consultation_type'] },
          { fields: ['created_at'] },
        ],
      }
    );
    return ConsultationBooking;
  }

  static associate(models) {
    ConsultationBooking.belongsTo(models.Country, {
      foreignKey: 'countryId',
      as: 'country',
    });
    ConsultationBooking.belongsTo(models.CountryManager, {
      foreignKey: 'managerId',
      as: 'manager',
    });
  }
}

export default ConsultationBooking;
