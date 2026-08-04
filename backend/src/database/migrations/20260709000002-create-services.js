import { timestamps, softDelete, metaFields } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('services', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      category_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'service_categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
      short_description: { type: Sequelize.STRING(500), allowNull: true },
      description: { type: Sequelize.TEXT('long'), allowNull: true },
      icon: { type: Sequelize.STRING(255), allowNull: true },
      featured_image: { type: Sequelize.STRING(500), allowNull: true },
      features: { type: Sequelize.JSON, allowNull: true },
      is_featured: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      sort_order: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: Sequelize.ENUM('draft', 'published', 'archived'),
        allowNull: false,
        defaultValue: 'draft',
      },
      ...metaFields(Sequelize),
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('services', ['category_id']);
    await queryInterface.addIndex('services', ['status']);
    await queryInterface.addIndex('services', ['is_featured']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('services');
  },
};

