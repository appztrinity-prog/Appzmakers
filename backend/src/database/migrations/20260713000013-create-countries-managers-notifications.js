import { timestamps, softDelete } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('countries', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      country_name: { type: Sequelize.STRING(150), allowNull: false },
      country_code: { type: Sequelize.STRING(10), allowNull: false, unique: true },
      iso_code: { type: Sequelize.STRING(3), allowNull: true },
      timezone: {
        type: Sequelize.STRING(64),
        allowNull: false,
        defaultValue: 'UTC',
      },
      currency: {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultValue: 'USD',
      },
      language: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'en',
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('countries', ['is_active']);

    await queryInterface.createTable('country_managers', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      country_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'countries', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      manager_name: { type: Sequelize.STRING(150), allowNull: false },
      designation: { type: Sequelize.STRING(150), allowNull: true },
      email: { type: Sequelize.STRING(191), allowNull: false },
      phone: { type: Sequelize.STRING(30), allowNull: true },
      whatsapp_number: { type: Sequelize.STRING(30), allowNull: true },
      google_calendar_email: { type: Sequelize.STRING(191), allowNull: true },
      profile_image: { type: Sequelize.STRING(500), allowNull: true },
      is_primary: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('country_managers', ['country_id']);
    await queryInterface.addIndex('country_managers', ['is_active']);
    await queryInterface.addIndex('country_managers', ['is_primary']);
    await queryInterface.addIndex('country_managers', ['email']);

    await queryInterface.createTable('dashboard_notifications', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      type: {
        type: Sequelize.ENUM('consultation_booking', 'system'),
        allowNull: false,
        defaultValue: 'system',
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      message: { type: Sequelize.TEXT, allowNull: false },
      entity_type: { type: Sequelize.STRING(100), allowNull: true },
      entity_id: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      is_read: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('dashboard_notifications', ['is_read']);
    await queryInterface.addIndex('dashboard_notifications', ['type']);
    await queryInterface.addIndex('dashboard_notifications', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('dashboard_notifications');
    await queryInterface.dropTable('country_managers');
    await queryInterface.dropTable('countries');
  },
};
