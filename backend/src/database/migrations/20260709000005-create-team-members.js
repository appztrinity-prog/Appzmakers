import { timestamps, softDelete } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('team_members', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      full_name: { type: Sequelize.STRING(150), allowNull: false },
      designation: { type: Sequelize.STRING(150), allowNull: false },
      department: { type: Sequelize.STRING(100), allowNull: true },
      bio: { type: Sequelize.TEXT, allowNull: true },
      profile_image: { type: Sequelize.STRING(500), allowNull: true },
      email: { type: Sequelize.STRING(191), allowNull: true },
      phone: { type: Sequelize.STRING(20), allowNull: true },
      linkedin: { type: Sequelize.STRING(500), allowNull: true },
      twitter: { type: Sequelize.STRING(500), allowNull: true },
      github: { type: Sequelize.STRING(500), allowNull: true },
      sort_order: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('team_members', ['is_active']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('team_members');
  },
};

