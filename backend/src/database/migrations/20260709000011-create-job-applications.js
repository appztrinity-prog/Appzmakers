import { timestamps } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('job_applications', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      career_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'careers', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      full_name: { type: Sequelize.STRING(150), allowNull: false },
      email: { type: Sequelize.STRING(191), allowNull: false },
      phone: { type: Sequelize.STRING(20), allowNull: true },
      resume_path: { type: Sequelize.STRING(500), allowNull: false },
      cover_letter: { type: Sequelize.TEXT, allowNull: true },
      linkedin_url: { type: Sequelize.STRING(500), allowNull: true },
      portfolio_url: { type: Sequelize.STRING(500), allowNull: true },
      status: {
        type: Sequelize.ENUM(
          'new',
          'reviewing',
          'shortlisted',
          'interviewed',
          'hired',
          'rejected'
        ),
        allowNull: false,
        defaultValue: 'new',
      },
      notes: { type: Sequelize.TEXT, allowNull: true },
      ...timestamps(Sequelize),
    });

    await queryInterface.addIndex('job_applications', ['career_id']);
    await queryInterface.addIndex('job_applications', ['status']);
    await queryInterface.addIndex('job_applications', ['email']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('job_applications');
  },
};

