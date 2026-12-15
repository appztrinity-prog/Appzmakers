/**
 * Add development_process and why_choose_us JSON columns to services table.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('services');

    if (!table.development_process) {
      await queryInterface.addColumn('services', 'development_process', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
    if (!table.why_choose_us) {
      await queryInterface.addColumn('services', 'why_choose_us', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('services');
    if (table.development_process) {
      await queryInterface.removeColumn('services', 'development_process');
    }
    if (table.why_choose_us) {
      await queryInterface.removeColumn('services', 'why_choose_us');
    }
  },
};
