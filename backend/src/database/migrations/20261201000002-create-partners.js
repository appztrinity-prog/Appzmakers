import { timestamps, softDelete } from './helpers.js';

/**
 * Create partners table for About Us → Our Partners.
 */
export default {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const names = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t.name));

    if (!names.includes('partners')) {
      await queryInterface.createTable('partners', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: {
          type: Sequelize.STRING(200),
          allowNull: false,
        },
        logo: {
          type: Sequelize.STRING(500),
          allowNull: true,
        },
        cover_image: {
          type: Sequelize.STRING(500),
          allowNull: true,
        },
        short_description: {
          type: Sequelize.STRING(500),
          allowNull: true,
        },
        description: {
          type: Sequelize.TEXT,
          allowNull: true,
        },
        display_order: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
        },
        status: {
          type: Sequelize.ENUM('active', 'inactive'),
          allowNull: false,
          defaultValue: 'active',
        },
        created_by: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: true,
        },
        updated_by: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: true,
        },
        ...timestamps(Sequelize),
        ...softDelete(Sequelize),
      });

      await queryInterface.addIndex('partners', ['status']);
      await queryInterface.addIndex('partners', ['display_order']);
    } else {
      const table = await queryInterface.describeTable('partners');
      if (!table.title) {
        await queryInterface.addColumn('partners', 'title', {
          type: Sequelize.STRING(200),
          allowNull: false,
          defaultValue: '',
        });
      }
      if (!table.logo) {
        await queryInterface.addColumn('partners', 'logo', {
          type: Sequelize.STRING(500),
          allowNull: true,
        });
      }
      if (!table.cover_image) {
        await queryInterface.addColumn('partners', 'cover_image', {
          type: Sequelize.STRING(500),
          allowNull: true,
        });
      }
      if (!table.short_description) {
        await queryInterface.addColumn('partners', 'short_description', {
          type: Sequelize.STRING(500),
          allowNull: true,
        });
      }
      if (!table.description) {
        await queryInterface.addColumn('partners', 'description', {
          type: Sequelize.TEXT,
          allowNull: true,
        });
      }
    }
  },

  async down(queryInterface) {
    const tables = await queryInterface.showAllTables();
    const names = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t.name));
    if (names.includes('partners')) {
      await queryInterface.dropTable('partners');
    }
  },
};
