/**
 * Add page banner images to website_settings table.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    const bannerColumns = [
      'about_banner',
      'services_banner',
      'products_banner',
      'case_studies_banner',
      'startups_banner',
      'careers_banner',
      'contact_banner',
      'events_banner',
      'blogs_banner',
      'consultation_banner',
    ];

    for (const col of bannerColumns) {
      if (!table[col]) {
        await queryInterface.addColumn('website_settings', col, {
          type: Sequelize.STRING(500),
          allowNull: true,
        });
      }
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('website_settings');

    const bannerColumns = [
      'about_banner',
      'services_banner',
      'products_banner',
      'case_studies_banner',
      'startups_banner',
      'careers_banner',
      'contact_banner',
      'events_banner',
      'blogs_banner',
      'consultation_banner',
    ];

    for (const col of bannerColumns) {
      if (table[col]) {
        await queryInterface.removeColumn('website_settings', col);
      }
    }
  },
};
