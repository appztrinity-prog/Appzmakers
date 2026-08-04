import { timestamps, softDelete } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('careers', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
      department: { type: Sequelize.STRING(100), allowNull: true },
      location: { type: Sequelize.STRING(150), allowNull: true },
      employment_type: {
        type: Sequelize.ENUM(
          'full_time',
          'part_time',
          'contract',
          'internship',
          'remote'
        ),
        allowNull: false,
        defaultValue: 'full_time',
      },
      experience_level: { type: Sequelize.STRING(50), allowNull: true },
      description: { type: Sequelize.TEXT('long'), allowNull: true },
      requirements: { type: Sequelize.TEXT, allowNull: true },
      responsibilities: { type: Sequelize.TEXT, allowNull: true },
      salary_range: { type: Sequelize.STRING(100), allowNull: true },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      application_deadline: { type: Sequelize.DATEONLY, allowNull: true },
      sort_order: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('careers', ['is_active']);
    await queryInterface.addIndex('careers', ['department']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('careers');
  },
};

