import { timestamps } from './helpers.js';

async function indexExists(queryInterface, table, indexName) {
  const indexes = await queryInterface.showIndex(table);
  return indexes.some((idx) => idx.name === indexName);
}

export default {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const tableNames = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t.TABLE_NAME));

    if (!tableNames.includes('service_subcategories')) {
      await queryInterface.createTable('service_subcategories', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        category_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'service_categories', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        name: { type: Sequelize.STRING(150), allowNull: false },
        slug: { type: Sequelize.STRING(191), allowNull: false },
        description: { type: Sequelize.TEXT, allowNull: true },
        sort_order: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
        },
        is_active: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        ...timestamps(Sequelize),
      });
    }

    if (!(await indexExists(queryInterface, 'service_subcategories', 'service_subcategories_category_id'))) {
      await queryInterface.addIndex('service_subcategories', ['category_id']);
    }

    if (
      !(await indexExists(
        queryInterface,
        'service_subcategories',
        'service_subcategories_category_slug_unique'
      ))
    ) {
      await queryInterface.addIndex(
        'service_subcategories',
        ['category_id', 'slug'],
        { unique: true, name: 'service_subcategories_category_slug_unique' }
      );
    }

    const serviceCols = await queryInterface.describeTable('services');
    if (!serviceCols.subcategory_id) {
      await queryInterface.addColumn('services', 'subcategory_id', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'service_subcategories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        after: 'category_id',
      });
    }

    if (!(await indexExists(queryInterface, 'services', 'services_subcategory_id'))) {
      await queryInterface.addIndex('services', ['subcategory_id']);
    }
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('services', ['subcategory_id']);
    await queryInterface.removeColumn('services', 'subcategory_id');
    await queryInterface.dropTable('service_subcategories');
  },
};
