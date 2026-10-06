/**
 * Widen company_short_description (no word limit; allow longer short copy).
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');
    if (table.company_short_description) {
      await queryInterface.changeColumn('website_settings', 'company_short_description', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');
    if (table.company_short_description) {
      await queryInterface.changeColumn('website_settings', 'company_short_description', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }
  },
};
