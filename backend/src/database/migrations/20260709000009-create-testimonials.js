import { timestamps } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('testimonials', {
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
      case_study_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'case_studies', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      client_name: { type: Sequelize.STRING(150), allowNull: false },
      client_designation: { type: Sequelize.STRING(150), allowNull: true },
      client_company: { type: Sequelize.STRING(150), allowNull: true },
      content: { type: Sequelize.TEXT, allowNull: false },
      rating: { type: Sequelize.TINYINT.UNSIGNED, allowNull: true },
      avatar: { type: Sequelize.STRING(500), allowNull: true },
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
        defaultValue: 'published',
      },
      ...timestamps(Sequelize),
    });

    await queryInterface.addIndex('testimonials', ['service_id']);
    await queryInterface.addIndex('testimonials', ['case_study_id']);
    await queryInterface.addIndex('testimonials', ['is_featured']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('testimonials');
  },
};

