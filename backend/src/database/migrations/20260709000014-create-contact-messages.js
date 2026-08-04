import { timestamps } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('contact_messages', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      full_name: { type: Sequelize.STRING(150), allowNull: false },
      email: { type: Sequelize.STRING(191), allowNull: false },
      phone: { type: Sequelize.STRING(20), allowNull: true },
      subject: { type: Sequelize.STRING(255), allowNull: true },
      message: { type: Sequelize.TEXT, allowNull: false },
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
      ...timestamps(Sequelize),
    });

    await queryInterface.addIndex('contact_messages', ['status']);
    await queryInterface.addIndex('contact_messages', ['email']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('contact_messages');
  },
};

