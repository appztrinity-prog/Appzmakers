import { timestamps } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('quotations', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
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
      project_type: { type: Sequelize.STRING(150), allowNull: true },
      budget_range: { type: Sequelize.STRING(100), allowNull: true },
      timeline: { type: Sequelize.STRING(100), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      srs_file_path: { type: Sequelize.STRING(500), allowNull: true },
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
      quoted_amount: { type: Sequelize.DECIMAL(12, 2), allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      ...timestamps(Sequelize),
    });

    await queryInterface.addIndex('quotations', ['assigned_admin_id']);
    await queryInterface.addIndex('quotations', ['status']);
    await queryInterface.addIndex('quotations', ['email']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('quotations');
  },
};

