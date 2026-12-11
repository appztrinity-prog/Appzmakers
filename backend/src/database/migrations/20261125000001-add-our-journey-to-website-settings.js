/**
 * Add Our Journey / Timeline fields to website_settings table.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    if (!table.journey_title) {
      await queryInterface.addColumn('website_settings', 'journey_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    if (!table.journey_subtitle) {
      await queryInterface.addColumn('website_settings', 'journey_subtitle', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    if (!table.journey_items) {
      await queryInterface.addColumn('website_settings', 'journey_items', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('website_settings');

    if (table.journey_title) await queryInterface.removeColumn('website_settings', 'journey_title');
    if (table.journey_subtitle) await queryInterface.removeColumn('website_settings', 'journey_subtitle');
    if (table.journey_items) await queryInterface.removeColumn('website_settings', 'journey_items');
  },
};
