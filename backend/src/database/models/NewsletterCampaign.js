import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import {
  NEWSLETTER_CAMPAIGN_STATUS,
  NEWSLETTER_EMAIL_TEMPLATE,
} from '../../constants/index.js';

/**
 * NewsletterCampaign — draft / schedule / send newsletter campaigns.
 * Soft-deleted via paranoid mode.
 */
class NewsletterCampaign extends BaseModel {
  static initModel(sequelize) {
    NewsletterCampaign.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        campaignName: {
          type: DataTypes.STRING(255),
          allowNull: false,
          field: 'campaign_name',
        },
        subject: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        emailTemplate: {
          type: DataTypes.ENUM(...Object.values(NEWSLETTER_EMAIL_TEMPLATE)),
          allowNull: false,
          defaultValue: NEWSLETTER_EMAIL_TEMPLATE.CUSTOM,
          field: 'email_template',
        },
        emailContent: {
          type: DataTypes.TEXT('long'),
          allowNull: false,
          field: 'email_content',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(NEWSLETTER_CAMPAIGN_STATUS)),
          allowNull: false,
          defaultValue: NEWSLETTER_CAMPAIGN_STATUS.DRAFT,
        },
        scheduledAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'scheduled_at',
        },
        sentAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'sent_at',
        },
        totalRecipients: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'total_recipients',
        },
        successfulDeliveries: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'successful_deliveries',
        },
        failedDeliveries: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'failed_deliveries',
        },
        createdBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'created_by',
        },
      },
      {
        sequelize,
        modelName: 'NewsletterCampaign',
        tableName: 'newsletter_campaigns',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['scheduled_at'] },
          { fields: ['created_by'] },
          { fields: ['created_at'] },
        ],
      }
    );
    return NewsletterCampaign;
  }

  static associate(models) {
    NewsletterCampaign.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    NewsletterCampaign.hasMany(models.NewsletterHistory, {
      foreignKey: 'campaignId',
      as: 'history',
    });
  }
}

export default NewsletterCampaign;
