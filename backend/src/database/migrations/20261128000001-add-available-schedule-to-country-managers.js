/**
 * Add available_schedule to country_managers table.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('country_managers');

    if (!table.available_schedule) {
      await queryInterface.addColumn('country_managers', 'available_schedule', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('country_managers');

    if (table.available_schedule) {
      await queryInterface.removeColumn('country_managers', 'available_schedule');
    }
  },
};
