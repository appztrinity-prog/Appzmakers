import { timestamps, softDelete } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('events', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
      description: { type: Sequelize.TEXT('long'), allowNull: true },
      location: { type: Sequelize.STRING(255), allowNull: true },
      venue: { type: Sequelize.STRING(255), allowNull: true },
      event_date: { type: Sequelize.DATE, allowNull: false },
      end_date: { type: Sequelize.DATE, allowNull: true },
      featured_image: { type: Sequelize.STRING(500), allowNull: true },
      registration_url: { type: Sequelize.STRING(500), allowNull: true },
      is_featured: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: Sequelize.ENUM('draft', 'published', 'archived'),
        allowNull: false,
        defaultValue: 'draft',
      },
      meta_title: { type: Sequelize.STRING(255), allowNull: true },
      meta_description: { type: Sequelize.STRING(500), allowNull: true },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('events', ['event_date']);
    await queryInterface.addIndex('events', ['status']);
    await queryInterface.addIndex('events', ['is_featured']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('events');
  },
};

