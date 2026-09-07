/**
 * Add mentorship_topics JSON to teams — used by Leadership mentors.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('teams').catch(() => null);
    if (!table) return;

    if (!table.mentorship_topics) {
      await queryInterface.addColumn('teams', 'mentorship_topics', {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: null,
        after: 'description',
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('teams').catch(() => null);
    if (!table?.mentorship_topics) return;
    await queryInterface.removeColumn('teams', 'mentorship_topics');
  },
};
