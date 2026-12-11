import { timestamps, softDelete } from './helpers.js';

/**
 * Create social_responsibilities table for Resources → AppZ Social Responsibility (ASR).
 */
export default {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const names = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t.name));

    if (!names.includes('social_responsibilities')) {
      await queryInterface.createTable('social_responsibilities', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: {
          type: Sequelize.STRING(200),
          allowNull: false,
        },
        slug: {
          type: Sequelize.STRING(220),
          allowNull: true,
          unique: true,
        },
        short_description: {
          type: Sequelize.STRING(500),
          allowNull: true,
        },
        description: {
          type: Sequelize.TEXT('long'),
          allowNull: true,
        },
        icon: {
          type: Sequelize.STRING(500),
          allowNull: true,
        },
        banner_image: {
          type: Sequelize.STRING(500),
          allowNull: true,
        },
        images: {
          type: Sequelize.JSON,
          allowNull: true,
        },
        video_url: {
          type: Sequelize.STRING(500),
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

      await queryInterface.addIndex('social_responsibilities', ['status']);
      await queryInterface.addIndex('social_responsibilities', ['display_order']);
    }
  },

  async down(queryInterface) {
    const tables = await queryInterface.showAllTables();
    const names = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t.name));
    if (names.includes('social_responsibilities')) {
      await queryInterface.dropTable('social_responsibilities');
    }
  },
};
