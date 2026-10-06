export default {
  async up(queryInterface, Sequelize) {
    const tables = [
      'services',
      'products',
      'case_studies',
      'events',
      'vacancies',
    ];

    for (const table of tables) {
      const desc = await queryInterface.describeTable(table).catch(() => null);
      if (!desc?.short_description) continue;
      await queryInterface.changeColumn(table, 'short_description', {
        type: Sequelize.TEXT,
        allowNull: desc.short_description.allowNull ?? true,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tables = [
      'services',
      'products',
      'case_studies',
      'events',
      'vacancies',
    ];

    for (const table of tables) {
      const desc = await queryInterface.describeTable(table).catch(() => null);
      if (!desc?.short_description) continue;
      await queryInterface.changeColumn(table, 'short_description', {
        type: Sequelize.STRING(500),
        allowNull: desc.short_description.allowNull ?? true,
      });
    }
  },
};
