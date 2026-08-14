/**
 * Add clients + related_services to products; relax category requirement.
 */
export async function up(queryInterface, Sequelize) {
  const table = await queryInterface.describeTable('products');

  if (!table.clients) {
    await queryInterface.addColumn('products', 'clients', {
      type: Sequelize.JSON,
      allowNull: true,
      defaultValue: null,
    });
  }

  if (!table.related_services) {
    await queryInterface.addColumn('products', 'related_services', {
      type: Sequelize.JSON,
      allowNull: true,
      defaultValue: null,
    });
  }

  // Category stays for backwards compatibility but becomes optional with a default
  if (table.category) {
    await queryInterface.changeColumn('products', 'category', {
      type: Sequelize.STRING(100),
      allowNull: true,
      defaultValue: 'General',
    });
  }
}

export async function down(queryInterface, Sequelize) {
  const table = await queryInterface.describeTable('products');

  if (table.related_services) {
    await queryInterface.removeColumn('products', 'related_services');
  }
  if (table.clients) {
    await queryInterface.removeColumn('products', 'clients');
  }

  if (table.category) {
    await queryInterface.changeColumn('products', 'category', {
      type: Sequelize.STRING(100),
      allowNull: false,
    });
  }
}
