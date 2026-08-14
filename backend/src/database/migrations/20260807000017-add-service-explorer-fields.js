/**
 * Add frontend explorer content fields to services.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('services');

    if (!table.heading) {
      await queryInterface.addColumn('services', 'heading', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }
    if (!table.key_benefits) {
      await queryInterface.addColumn('services', 'key_benefits', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
    if (!table.ideal_for) {
      await queryInterface.addColumn('services', 'ideal_for', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
    if (!table.business_benefits) {
      await queryInterface.addColumn('services', 'business_benefits', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
    if (!table.related_services) {
      await queryInterface.addColumn('services', 'related_services', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('services');
    for (const col of [
      'heading',
      'key_benefits',
      'ideal_for',
      'business_benefits',
      'related_services',
    ]) {
      if (table[col]) await queryInterface.removeColumn('services', col);
    }
  },
};
