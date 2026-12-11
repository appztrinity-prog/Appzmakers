/**
 * Add video_url to case_studies table.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('case_studies');

    if (!table.video_url) {
      await queryInterface.addColumn('case_studies', 'video_url', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('case_studies');

    if (table.video_url) {
      await queryInterface.removeColumn('case_studies', 'video_url');
    }
  },
};
