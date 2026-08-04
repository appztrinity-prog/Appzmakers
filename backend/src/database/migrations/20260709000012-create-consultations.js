import { timestamps } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('consultations', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      service_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'services', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      assigned_admin_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      full_name: { type: Sequelize.STRING(150), allowNull: false },
      email: { type: Sequelize.STRING(191), allowNull: false },
      phone: { type: Sequelize.STRING(20), allowNull: true },
      company: { type: Sequelize.STRING(150), allowNull: true },
      service_interest: { type: Sequelize.STRING(255), allowNull: true },
      budget: { type: Sequelize.STRING(100), allowNull: true },
      preferred_date: { type: Sequelize.DATEONLY, allowNull: true },
      message: { type: Sequelize.TEXT, allowNull: true },
      status: {
        type: Sequelize.ENUM(
          'new',
          'in_progress',
          'contacted',
          'quoted',
          'closed',
          'rejected'
        ),
        allowNull: false,
        defaultValue: 'new',
      },
      notes: { type: Sequelize.TEXT, allowNull: true },
      ...timestamps(Sequelize),
    });

    await queryInterface.addIndex('consultations', ['service_id']);
    await queryInterface.addIndex('consultations', ['assigned_admin_id']);
    await queryInterface.addIndex('consultations', ['status']);
    await queryInterface.addIndex('consultations', ['email']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('consultations');
  },
};

