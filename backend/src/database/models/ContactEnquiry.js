import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import {
  ENQUIRY_STATUS,
  ENQUIRY_PRIORITY,
  ENQUIRY_SOURCE,
  PREFERRED_CONTACT_METHOD,
} from '../../constants/index.js';

/**
 * ContactEnquiry Model — website contact enquiries / leads.
 * Soft-deleted via paranoid mode. Table: contact_messages (legacy).
 */
class ContactEnquiry extends BaseModel {
  static initModel(sequelize) {
    ContactEnquiry.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        enquiryNumber: {
          type: DataTypes.STRING(30),
          allowNull: false,
          unique: {
            name: 'contact_messages_enquiry_number_unique',
            msg: 'Enquiry number must be unique',
          },
          field: 'enquiry_number',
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
          allowNull: true,
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        subject: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        serviceId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'service_id',
        },
        message: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        attachmentUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'attachment_url',
        },
        preferredContactMethod: {
          type: DataTypes.ENUM(...Object.values(PREFERRED_CONTACT_METHOD)),
          allowNull: false,
          defaultValue: PREFERRED_CONTACT_METHOD.EMAIL,
          field: 'preferred_contact_method',
        },
        source: {
          type: DataTypes.ENUM(...Object.values(ENQUIRY_SOURCE)),
          allowNull: false,
          defaultValue: ENQUIRY_SOURCE.WEBSITE,
        },
        priority: {
          type: DataTypes.ENUM(...Object.values(ENQUIRY_PRIORITY)),
          allowNull: false,
          defaultValue: ENQUIRY_PRIORITY.MEDIUM,
        },
        status: {
          type: DataTypes.ENUM(...Object.values(ENQUIRY_STATUS)),
          allowNull: false,
          defaultValue: ENQUIRY_STATUS.NEW,
        },
        assignedTo: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'assigned_to',
        },
        adminReply: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'admin_reply',
        },
        repliedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'replied_at',
        },
        resolvedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'resolved_at',
        },
        ipAddress: {
          type: DataTypes.STRING(45),
          allowNull: true,
          field: 'ip_address',
        },
        userAgent: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'user_agent',
        },
      },
      {
        sequelize,
        modelName: 'ContactEnquiry',
        tableName: 'contact_messages',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['priority'] },
          { fields: ['email'] },
          { fields: ['enquiry_number'] },
          { fields: ['assigned_to'] },
          { fields: ['source'] },
          { fields: ['created_at'] },
        ],
      }
    );
    return ContactEnquiry;
  }

  static associate(models) {
    ContactEnquiry.belongsTo(models.Service, {
      foreignKey: 'serviceId',
      as: 'service',
    });
    ContactEnquiry.belongsTo(models.Admin, {
      foreignKey: 'assignedTo',
      as: 'assignee',
    });
  }
}

export default ContactEnquiry;
