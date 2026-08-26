/**
 * Add company_profile column to website_settings for Contact Us company profile PDF.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    if (!table.company_profile) {
      await queryInterface.addColumn('website_settings', 'company_profile', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('website_settings');

    if (table.company_profile) {
      await queryInterface.removeColumn('website_settings', 'company_profile');
    }
  },
};
