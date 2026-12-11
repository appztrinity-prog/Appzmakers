/**
 * Add Overview, Mission, and Vision fields to website_settings table.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('website_settings');

    if (!table.overview_title) {
      await queryInterface.addColumn('website_settings', 'overview_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    if (!table.overview_subtitle) {
      await queryInterface.addColumn('website_settings', 'overview_subtitle', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    if (!table.mission_title) {
      await queryInterface.addColumn('website_settings', 'mission_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    if (!table.mission_content) {
      await queryInterface.addColumn('website_settings', 'mission_content', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    if (!table.mission_points) {
      await queryInterface.addColumn('website_settings', 'mission_points', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }

    if (!table.vision_title) {
      await queryInterface.addColumn('website_settings', 'vision_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    if (!table.vision_content) {
      await queryInterface.addColumn('website_settings', 'vision_content', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    if (!table.vision_points) {
      await queryInterface.addColumn('website_settings', 'vision_points', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('website_settings');

    if (table.overview_title) await queryInterface.removeColumn('website_settings', 'overview_title');
    if (table.overview_subtitle) await queryInterface.removeColumn('website_settings', 'overview_subtitle');
    if (table.mission_title) await queryInterface.removeColumn('website_settings', 'mission_title');
    if (table.mission_content) await queryInterface.removeColumn('website_settings', 'mission_content');
    if (table.mission_points) await queryInterface.removeColumn('website_settings', 'mission_points');
    if (table.vision_title) await queryInterface.removeColumn('website_settings', 'vision_title');
    if (table.vision_content) await queryInterface.removeColumn('website_settings', 'vision_content');
    if (table.vision_points) await queryInterface.removeColumn('website_settings', 'vision_points');
  },
};

