/**
 * Add Why Choose Us section fields to website_settings table.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    if (!table.why_choose_tagline) {
      await queryInterface.addColumn('website_settings', 'why_choose_tagline', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    if (!table.why_choose_title) {
      await queryInterface.addColumn('website_settings', 'why_choose_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    if (!table.why_choose_description) {
      await queryInterface.addColumn('website_settings', 'why_choose_description', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    if (!table.why_choose_image) {
      await queryInterface.addColumn('website_settings', 'why_choose_image', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    if (!table.why_choose_features) {
      await queryInterface.addColumn('website_settings', 'why_choose_features', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('website_settings');

    if (table.why_choose_tagline) {
      await queryInterface.removeColumn('website_settings', 'why_choose_tagline');
    }
    if (table.why_choose_title) {
      await queryInterface.removeColumn('website_settings', 'why_choose_title');
    }
    if (table.why_choose_description) {
      await queryInterface.removeColumn('website_settings', 'why_choose_description');
    }
    if (table.why_choose_image) {
      await queryInterface.removeColumn('website_settings', 'why_choose_image');
    }
    if (table.why_choose_features) {
      await queryInterface.removeColumn('website_settings', 'why_choose_features');
    }
  },
};

