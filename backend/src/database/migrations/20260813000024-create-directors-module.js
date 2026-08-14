import { timestamps, softDelete } from './helpers.js';

const SEED = [
  {
    name: 'Robert Fox',
    designation: 'Chairman',
    image:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80&auto=format&fit=crop',
    description: 'Experienced leader in the tech industry.',
    linkedin: '',
    display_order: 1,
    status: 'active',
  },
  {
    name: 'Jane Doe',
    designation: 'Director',
    image:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80&auto=format&fit=crop',
    description: 'Expert in strategic partnerships.',
    linkedin: '',
    display_order: 2,
    status: 'active',
  },
];

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('directors', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      name: { type: Sequelize.STRING(150), allowNull: false },
      designation: { type: Sequelize.STRING(150), allowNull: false },
      image: { type: Sequelize.STRING(500), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      linkedin: { type: Sequelize.STRING(500), allowNull: true },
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
      created_by: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      updated_by: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    const [indexes] = await queryInterface.sequelize.query(
      `SHOW INDEX FROM directors WHERE Key_name IN ('directors_status', 'directors_display_order')`
    );
    const existing = new Set((indexes || []).map((row) => row.Key_name));
    if (!existing.has('directors_status')) {
      await queryInterface.addIndex('directors', ['status'], { name: 'directors_status' });
    }
    if (!existing.has('directors_display_order')) {
      await queryInterface.addIndex('directors', ['display_order'], { name: 'directors_display_order' });
    }

    const [existingRows] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS total FROM directors'
    );
    if (Number(existingRows?.[0]?.total || 0) === 0) {
      const now = new Date();
      await queryInterface.bulkInsert(
        'directors',
        SEED.map((row) => ({
          ...row,
          created_at: now,
          updated_at: now,
        }))
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('directors');
  },
};
