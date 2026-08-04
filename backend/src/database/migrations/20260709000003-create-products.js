import { timestamps, softDelete, metaFields } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('products', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
      short_description: { type: Sequelize.STRING(500), allowNull: true },
      description: { type: Sequelize.TEXT('long'), allowNull: true },
      featured_image: { type: Sequelize.STRING(500), allowNull: true },
      gallery: { type: Sequelize.JSON, allowNull: true },
      price: { type: Sequelize.DECIMAL(12, 2), allowNull: true },
      currency: {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultValue: 'INR',
      },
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

    await queryInterface.addIndex('products', ['status']);
    await queryInterface.addIndex('products', ['is_featured']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('products');
  },
};

