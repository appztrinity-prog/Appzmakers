/**
 * Mentor profile fields on teams: contact, social links, education, achievements.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('teams').catch(() => null);
    if (!table) return;

    const columns = [
      ['email', { type: Sequelize.STRING(191), allowNull: true }],
      ['phone', { type: Sequelize.STRING(30), allowNull: true }],
      ['location', { type: Sequelize.STRING(255), allowNull: true }],
      ['website', { type: Sequelize.STRING(500), allowNull: true }],
      ['linkedin', { type: Sequelize.STRING(500), allowNull: true }],
      ['twitter', { type: Sequelize.STRING(500), allowNull: true }],
      ['facebook', { type: Sequelize.STRING(500), allowNull: true }],
      ['instagram', { type: Sequelize.STRING(500), allowNull: true }],
      ['youtube', { type: Sequelize.STRING(500), allowNull: true }],
      ['education', { type: Sequelize.JSON, allowNull: true }],
      ['achievements', { type: Sequelize.JSON, allowNull: true }],
    ];

    for (const [name, spec] of columns) {
      if (!table[name]) {
        await queryInterface.addColumn('teams', name, spec);
      }
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('teams').catch(() => null);
    if (!table) return;
    const names = [
      'email',
      'phone',
      'location',
      'website',
      'linkedin',
      'twitter',
      'facebook',
      'instagram',
      'youtube',
      'education',
      'achievements',
    ];
    for (const name of names) {
      if (table[name]) await queryInterface.removeColumn('teams', name);
    }
  },
};
