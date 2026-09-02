/**
 * Add `section` to teams — leadership (mentors) vs family (operational teams).
 */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('teams', 'section', {
      type: Sequelize.ENUM('leadership', 'family'),
      allowNull: false,
      defaultValue: 'family',
      after: 'description',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('teams', 'section');
  },
};
