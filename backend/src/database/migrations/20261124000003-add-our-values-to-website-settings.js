/**
 * Add Our Values fields to website_settings table.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    if (!table.values_title) {
      await queryInterface.addColumn('website_settings', 'values_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    if (!table.values_subtitle) {
      await queryInterface.addColumn('website_settings', 'values_subtitle', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    if (!table.values_items) {
      await queryInterface.addColumn('website_settings', 'values_items', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('website_settings');

    if (table.values_title) await queryInterface.removeColumn('website_settings', 'values_title');
    if (table.values_subtitle) await queryInterface.removeColumn('website_settings', 'values_subtitle');
    if (table.values_items) await queryInterface.removeColumn('website_settings', 'values_items');
  },
};

