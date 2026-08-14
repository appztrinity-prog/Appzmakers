import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { NEWSLETTER_DELIVERY_STATUS } from '../../constants/index.js';

/**
 * NewsletterHistory — per-recipient delivery tracking for campaigns.
 */
class NewsletterHistory extends BaseModel {
  static initModel(sequelize) {
    NewsletterHistory.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        campaignId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'campaign_id',
        },
        subscriberId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'subscriber_id',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
        },
        deliveryStatus: {
          type: DataTypes.ENUM(...Object.values(NEWSLETTER_DELIVERY_STATUS)),
          allowNull: false,
          defaultValue: NEWSLETTER_DELIVERY_STATUS.PENDING,
          field: 'delivery_status',
        },
        opened: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        clicked: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        sentAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'sent_at',
        },
      },
      {
        sequelize,
        modelName: 'NewsletterHistory',
        tableName: 'newsletter_history',
        ...BaseModel.baseOptions({
          paranoid: false,
          updatedAt: false,
        }),
        indexes: [
          { fields: ['campaign_id'] },
          { fields: ['subscriber_id'] },
          { fields: ['email'] },
          { fields: ['delivery_status'] },
          { fields: ['sent_at'] },
        ],
      }
    );
    return NewsletterHistory;
  }

  static associate(models) {
    NewsletterHistory.belongsTo(models.NewsletterCampaign, {
      foreignKey: 'campaignId',
      as: 'campaign',
    });
    NewsletterHistory.belongsTo(models.NewsletterSubscriber, {
      foreignKey: 'subscriberId',
      as: 'subscriber',
    });
  }
}

export default NewsletterHistory;
