import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import {
  NEWSLETTER_SUBSCRIBER_STATUS,
  NEWSLETTER_SOURCE,
} from '../../constants/index.js';

/**
 * NewsletterSubscriber — double opt-in newsletter list.
 * Soft-deleted via paranoid mode.
 */
class NewsletterSubscriber extends BaseModel {
  static initModel(sequelize) {
    NewsletterSubscriber.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: {
            name: 'newsletter_subscribers_email_unique',
            msg: 'Email is already subscribed',
          },
        },
        fullName: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'full_name',
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        preferredLanguage: {
          type: DataTypes.STRING(50),
          allowNull: true,
          defaultValue: 'en',
          field: 'preferred_language',
        },
        source: {
          type: DataTypes.ENUM(...Object.values(NEWSLETTER_SOURCE)),
          allowNull: false,
          defaultValue: NEWSLETTER_SOURCE.FOOTER,
        },
        status: {
          type: DataTypes.ENUM(
            ...Object.values(NEWSLETTER_SUBSCRIBER_STATUS)
          ),
          allowNull: false,
          defaultValue: NEWSLETTER_SUBSCRIBER_STATUS.PENDING_VERIFICATION,
        },
        verificationToken: {
          type: DataTypes.STRING(128),
          allowNull: true,
          field: 'verification_token',
        },
        isVerified: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_verified',
        },
        subscribedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'subscribed_at',
        },
        unsubscribedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'unsubscribed_at',
        },
        lastEmailSent: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'last_email_sent',
        },
      },
      {
        sequelize,
        modelName: 'NewsletterSubscriber',
        tableName: 'newsletter_subscribers',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['email'], unique: true },
          { fields: ['status'] },
          { fields: ['is_verified'] },
          { fields: ['country'] },
          { fields: ['verification_token'] },
          { fields: ['created_at'] },
        ],
      }
    );
    return NewsletterSubscriber;
  }

  static associate(models) {
    NewsletterSubscriber.hasMany(models.NewsletterHistory, {
      foreignKey: 'subscriberId',
      as: 'deliveryHistory',
    });
  }
}

export default NewsletterSubscriber;
