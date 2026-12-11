/**
 * Add tiktok column to website_settings table.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    if (!table.tiktok) {
      await queryInterface.addColumn('website_settings', 'tiktok', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('website_settings');

    if (table.tiktok) {
      await queryInterface.removeColumn('website_settings', 'tiktok');
    }
  },
};
