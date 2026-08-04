import { timestamps } from './helpers.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('settings', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      group: {
        type: Sequelize.STRING(100),
        allowNull: false,
        defaultValue: 'general',
      },
      key: { type: Sequelize.STRING(150), allowNull: false },
      value: { type: Sequelize.TEXT('long'), allowNull: true },
      type: {
        type: Sequelize.ENUM('string', 'number', 'boolean', 'json', 'text'),
        allowNull: false,
        defaultValue: 'string',
      },
      is_public: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      description: { type: Sequelize.STRING(500), allowNull: true },
      ...timestamps(Sequelize),
    });

    await queryInterface.addIndex('settings', ['group', 'key'], {
      unique: true,
      name: 'settings_group_key_unique',
    });
    await queryInterface.addIndex('settings', ['is_public']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('settings');
  },
};

