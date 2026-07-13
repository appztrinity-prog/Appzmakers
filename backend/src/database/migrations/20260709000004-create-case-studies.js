import { timestamps, softDelete, metaFields } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('case_studies', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      service_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'services', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
      client_name: { type: Sequelize.STRING(150), allowNull: true },
      industry: { type: Sequelize.STRING(100), allowNull: true },
      challenge: { type: Sequelize.TEXT, allowNull: true },
      solution: { type: Sequelize.TEXT('long'), allowNull: true },
      results: { type: Sequelize.TEXT, allowNull: true },
      featured_image: { type: Sequelize.STRING(500), allowNull: true },
      gallery: { type: Sequelize.JSON, allowNull: true },
      technologies: { type: Sequelize.JSON, allowNull: true },
      project_url: { type: Sequelize.STRING(500), allowNull: true },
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

    await queryInterface.addIndex('case_studies', ['service_id']);
    await queryInterface.addIndex('case_studies', ['status']);
    await queryInterface.addIndex('case_studies', ['is_featured']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('case_studies');
  },
};

