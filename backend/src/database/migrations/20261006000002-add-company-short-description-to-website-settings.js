/**
 * Add company_short_description for Home hero (max ~10 words).
 * company_description remains the long About section copy.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    if (!table.company_short_description) {
      await queryInterface.addColumn('website_settings', 'company_short_description', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('website_settings');

    if (table.company_short_description) {
      await queryInterface.removeColumn('website_settings', 'company_short_description');
    }
  },
};
