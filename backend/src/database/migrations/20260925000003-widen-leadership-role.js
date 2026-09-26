/**
 * Allow free-text leadership roles longer than the original enum labels.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('teams').catch(() => null);
    if (!table?.leadership_role) return;
    await queryInterface.changeColumn('teams', 'leadership_role', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('teams').catch(() => null);
    if (!table?.leadership_role) return;
    await queryInterface.changeColumn('teams', 'leadership_role', {
      type: Sequelize.STRING(50),
      allowNull: true,
    });
  },
};
