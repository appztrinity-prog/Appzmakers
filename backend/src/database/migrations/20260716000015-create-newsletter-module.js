import { timestamps, softDelete } from './helpers.js';

/**
 * Create newsletter_subscribers, newsletter_campaigns, newsletter_history.
 */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('newsletter_subscribers', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      email: { type: Sequelize.STRING(191), allowNull: false, unique: true },
      full_name: { type: Sequelize.STRING(150), allowNull: true },
      country: { type: Sequelize.STRING(100), allowNull: true },
      preferred_language: {
        type: Sequelize.STRING(50),
        allowNull: true,
        defaultValue: 'en',
      },
      source: {
        type: Sequelize.ENUM(
          'homepage',
          'footer',
          'blog',
          'popup',
          'landing_page',
          'manual'
        ),
        allowNull: false,
        defaultValue: 'footer',
      },
      status: {
        type: Sequelize.ENUM(
          'pending_verification',
          'subscribed',
          'unsubscribed',
          'blocked'
        ),
        allowNull: false,
        defaultValue: 'pending_verification',
      },
      verification_token: { type: Sequelize.STRING(128), allowNull: true },
      is_verified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      subscribed_at: { type: Sequelize.DATE, allowNull: true },
      unsubscribed_at: { type: Sequelize.DATE, allowNull: true },
      last_email_sent: { type: Sequelize.DATE, allowNull: true },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('newsletter_subscribers', ['status']);
    await queryInterface.addIndex('newsletter_subscribers', ['is_verified']);
    await queryInterface.addIndex('newsletter_subscribers', ['country']);
    await queryInterface.addIndex('newsletter_subscribers', [
      'verification_token',
    ]);
    await queryInterface.addIndex('newsletter_subscribers', ['created_at']);

    await queryInterface.createTable('newsletter_campaigns', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      campaign_name: { type: Sequelize.STRING(255), allowNull: false },
      subject: { type: Sequelize.STRING(255), allowNull: false },
      email_template: {
        type: Sequelize.ENUM(
          'company_updates',
          'new_blogs',
          'events',
          'product_launch',
          'offers',
          'custom'
        ),
        allowNull: false,
        defaultValue: 'custom',
      },
      email_content: { type: Sequelize.TEXT('long'), allowNull: false },
      status: {
        type: Sequelize.ENUM(
          'draft',
          'scheduled',
          'sending',
          'completed',
          'cancelled'
        ),
        allowNull: false,
        defaultValue: 'draft',
      },
      scheduled_at: { type: Sequelize.DATE, allowNull: true },
      sent_at: { type: Sequelize.DATE, allowNull: true },
      total_recipients: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      successful_deliveries: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      failed_deliveries: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      created_by: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('newsletter_campaigns', ['status']);
    await queryInterface.addIndex('newsletter_campaigns', ['scheduled_at']);
    await queryInterface.addIndex('newsletter_campaigns', ['created_by']);
    await queryInterface.addIndex('newsletter_campaigns', ['created_at']);

    await queryInterface.createTable('newsletter_history', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      campaign_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'newsletter_campaigns', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      subscriber_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'newsletter_subscribers', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      email: { type: Sequelize.STRING(191), allowNull: false },
      delivery_status: {
        type: Sequelize.ENUM('pending', 'sent', 'failed', 'bounced'),
        allowNull: false,
        defaultValue: 'pending',
      },
      opened: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      clicked: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      sent_at: { type: Sequelize.DATE, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('newsletter_history', ['campaign_id']);
    await queryInterface.addIndex('newsletter_history', ['subscriber_id']);
    await queryInterface.addIndex('newsletter_history', ['email']);
    await queryInterface.addIndex('newsletter_history', ['delivery_status']);
    await queryInterface.addIndex('newsletter_history', ['sent_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('newsletter_history');
    await queryInterface.dropTable('newsletter_campaigns');
    await queryInterface.dropTable('newsletter_subscribers');
  },
};
