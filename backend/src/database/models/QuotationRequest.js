import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import {
  QUOTATION_STATUS,
  QUOTATION_PRIORITY,
  PROJECT_CATEGORY,
  PREFERRED_CONTACT_METHOD,
} from '../../constants/index.js';

/**
 * QuotationRequest — IT software project quotation workflow.
 * Soft-deleted via paranoid mode. Table: quotations (legacy).
 */
class QuotationRequest extends BaseModel {
  static initModel(sequelize) {
    QuotationRequest.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        quotationNumber: {
          type: DataTypes.STRING(30),
          allowNull: false,
          unique: {
            name: 'quotations_quotation_number_unique',
            msg: 'Quotation number must be unique',
          },
          field: 'quotation_number',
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
        whatsappNumber: {
          type: DataTypes.STRING(30),
          allowNull: true,
          field: 'whatsapp_number',
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        city: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        projectTitle: {
          type: DataTypes.STRING(255),
          allowNull: false,
          field: 'project_title',
        },
        projectCategory: {
          type: DataTypes.ENUM(...Object.values(PROJECT_CATEGORY)),
          allowNull: true,
          field: 'project_category',
        },
        budget: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: true,
        },
        currency: {
          type: DataTypes.STRING(10),
          allowNull: false,
          defaultValue: 'LKR',
        },
        timeline: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        preferredContactMethod: {
          type: DataTypes.ENUM(...Object.values(PREFERRED_CONTACT_METHOD)),
          allowNull: false,
          defaultValue: PREFERRED_CONTACT_METHOD.EMAIL,
          field: 'preferred_contact_method',
        },
        projectDescription: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: 'project_description',
        },
        additionalNotes: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'additional_notes',
        },
        srsDocument: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'srs_document',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(QUOTATION_STATUS)),
          allowNull: false,
          defaultValue: QUOTATION_STATUS.SUBMITTED,
        },
        priority: {
          type: DataTypes.ENUM(...Object.values(QUOTATION_PRIORITY)),
          allowNull: false,
          defaultValue: QUOTATION_PRIORITY.MEDIUM,
        },
        estimatedCost: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: true,
          field: 'estimated_cost',
        },
        adminNotes: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'admin_notes',
        },
        customerReply: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'customer_reply',
        },
        followUpDate: {
          type: DataTypes.DATEONLY,
          allowNull: true,
          field: 'follow_up_date',
        },
        assignedTo: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'assigned_to',
        },
        emailSent: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'email_sent',
        },
        whatsappSent: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'whatsapp_sent',
        },
        lastContactDate: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'last_contact_date',
        },
      },
      {
        sequelize,
        modelName: 'QuotationRequest',
        tableName: 'quotations',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['priority'] },
          { fields: ['email'] },
          { fields: ['quotation_number'] },
          { fields: ['assigned_to'] },
          { fields: ['project_category'] },
          { fields: ['created_at'] },
        ],
      }
    );
    return QuotationRequest;
  }

  static associate(models) {
    QuotationRequest.belongsTo(models.Admin, {
      foreignKey: 'assignedTo',
      as: 'assignee',
    });
  }
}

export default QuotationRequest;
