/**
 * Leadership team members (CEO, CTO, managers) are stored as teams.section = executive.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('teams').catch(() => null);
    if (!table) return;

    await queryInterface.sequelize.query(`
      ALTER TABLE \`teams\`
      MODIFY \`section\` ENUM('executive', 'leadership', 'family') NOT NULL DEFAULT 'family'
    `);

    if (!table.leadership_role) {
      await queryInterface.addColumn('teams', 'leadership_role', {
        type: Sequelize.STRING(50),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('teams').catch(() => null);
    if (!table) return;

    await queryInterface.sequelize.query(`
      UPDATE \`teams\` SET \`section\` = 'family' WHERE \`section\` = 'executive'
    `);
    await queryInterface.sequelize.query(`
      ALTER TABLE \`teams\`
      MODIFY \`section\` ENUM('leadership', 'family') NOT NULL DEFAULT 'family'
    `);

    if (table.leadership_role) {
      await queryInterface.removeColumn('teams', 'leadership_role');
    }
  },
};
