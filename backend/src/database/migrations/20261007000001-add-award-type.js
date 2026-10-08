/**
 * Add type column to distinguish awards vs participants.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('awards').catch(() => null);
    if (!table) return;

    if (!table.type) {
      await queryInterface.addColumn('awards', 'type', {
        type: Sequelize.ENUM('award', 'participant'),
        allowNull: false,
        defaultValue: 'award',
        after: 'title',
      });
    }

    try {
      await queryInterface.addIndex('awards', ['type'], {
        name: 'awards_type_idx',
      });
    } catch {
      // index may already exist
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('awards').catch(() => null);
    if (!table || !table.type) return;

    try {
      await queryInterface.removeIndex('awards', 'awards_type_idx');
    } catch {
      // ignore
    }
    await queryInterface.removeColumn('awards', 'type');
  },
};
