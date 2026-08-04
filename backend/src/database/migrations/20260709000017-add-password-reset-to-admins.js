import { timestamps } from './helpers.js';

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('admins', 'password_reset_token', {
      type: Sequelize.STRING(255),
      allowNull: true,
      defaultValue: null,
    });

    await queryInterface.addColumn('admins', 'password_reset_expires', {
      type: Sequelize.DATE,
      allowNull: true,
      defaultValue: null,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('admins', 'password_reset_expires');
    await queryInterface.removeColumn('admins', 'password_reset_token');
  },
};
