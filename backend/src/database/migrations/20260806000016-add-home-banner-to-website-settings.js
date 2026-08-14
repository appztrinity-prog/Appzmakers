/**
 * Add home_banner column to website_settings for Home Page Banner.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    if (!table.home_banner) {
      await queryInterface.addColumn('website_settings', 'home_banner', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    if (table.home_banner) {
      await queryInterface.removeColumn('website_settings', 'home_banner');
    }
  },
};

