/**
 * Add industries JSON column to services table for Admin-managed "Industries We Serve".
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('services');

    if (!table.industries) {
      await queryInterface.addColumn('services', 'industries', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('services');
    if (table.industries) {
      await queryInterface.removeColumn('services', 'industries');
    }
  },
};
