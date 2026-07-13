import { timestamps, softDelete, metaFields } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('blogs', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      category_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'blog_categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      author_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
      excerpt: { type: Sequelize.STRING(500), allowNull: true },
      content: { type: Sequelize.TEXT('long'), allowNull: true },
      featured_image: { type: Sequelize.STRING(500), allowNull: true },
      tags: { type: Sequelize.JSON, allowNull: true },
      status: {
        type: Sequelize.ENUM('draft', 'published', 'archived'),
        allowNull: false,
        defaultValue: 'draft',
      },
      published_at: { type: Sequelize.DATE, allowNull: true },
      views: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      ...metaFields(Sequelize),
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('blogs', ['category_id']);
    await queryInterface.addIndex('blogs', ['author_id']);
    await queryInterface.addIndex('blogs', ['status']);
    await queryInterface.addIndex('blogs', ['published_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('blogs');
  },
};

