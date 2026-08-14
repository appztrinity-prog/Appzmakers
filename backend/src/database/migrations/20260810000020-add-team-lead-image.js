/**
 * Add team lead image column.
 */
export async function up(queryInterface, Sequelize) {
  const table = await queryInterface.describeTable('teams');

  if (!table.lead_image) {
    await queryInterface.addColumn('teams', 'lead_image', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
  }
}

export async function down(queryInterface) {
  const table = await queryInterface.describeTable('teams');
  if (table.lead_image) {
    await queryInterface.removeColumn('teams', 'lead_image');
  }
}
