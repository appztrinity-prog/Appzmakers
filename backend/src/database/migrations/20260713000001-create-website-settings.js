import { timestamps } from './helpers.js';

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('website_settings', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      company_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
        defaultValue: 'AppZ Makers',
      },
      company_tagline: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      company_description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      company_logo: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      favicon: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      contact_email: {
        type: Sequelize.STRING(191),
        allowNull: true,
      },
      support_email: {
        type: Sequelize.STRING(191),
        allowNull: true,
      },
      phone_number: {
        type: Sequelize.STRING(30),
        allowNull: true,
      },
      whatsapp_number: {
        type: Sequelize.STRING(30),
        allowNull: true,
      },
      address: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      city: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      state: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      country: {
        type: Sequelize.STRING(100),
        allowNull: true,
        defaultValue: 'India',
      },
      postal_code: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },
      google_map_embed: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      business_hours: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      facebook: { type: Sequelize.STRING(500), allowNull: true },
      instagram: { type: Sequelize.STRING(500), allowNull: true },
      linkedin: { type: Sequelize.STRING(500), allowNull: true },
      youtube: { type: Sequelize.STRING(500), allowNull: true },
      x: { type: Sequelize.STRING(500), allowNull: true },
      github: { type: Sequelize.STRING(500), allowNull: true },
      website: { type: Sequelize.STRING(500), allowNull: true },
      primary_color: {
        type: Sequelize.STRING(20),
        allowNull: true,
        defaultValue: '#0F766E',
      },
      secondary_color: {
        type: Sequelize.STRING(20),
        allowNull: true,
        defaultValue: '#134E4A',
      },
      copyright_text: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      privacy_policy_url: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      terms_url: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      default_meta_title: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      default_meta_description: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      default_meta_keywords: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      ...timestamps(Sequelize),
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('website_settings');
  },
};
