import { timestamps, softDelete } from './helpers.js';

const STARTUP_SEED = [
  {
    title: 'SmartInvoice AI',
    slug: 'smartinvoice-ai',
    tagline: 'Automated invoicing for growing SMEs',
    description:
      'An AI-assisted billing platform that helps small businesses create, send, and reconcile invoices with less manual work.',
    image:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80&auto=format&fit=crop',
    category: 'FinTech',
    stage: 'development',
    technology: 'React, Node.js, PostgreSQL, OpenAI',
    project_url: '',
    demo_url: '',
    is_featured: true,
    display_order: 1,
    status: 'active',
  },
  {
    title: 'HealthTrack Portal',
    slug: 'healthtrack-portal',
    tagline: 'Patient engagement for modern clinics',
    description:
      'A digital health companion that connects patients with care teams through appointments, reminders, and secure messaging.',
    image:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80&auto=format&fit=crop',
    category: 'HealthTech',
    stage: 'beta',
    technology: 'Next.js, Laravel, MySQL',
    project_url: '',
    demo_url: '',
    is_featured: true,
    display_order: 2,
    status: 'active',
  },
  {
    title: 'CampusConnect',
    slug: 'campusconnect',
    tagline: 'Community platform for universities',
    description:
      'A campus-wide app concept for events, clubs, and student collaboration — currently in early prototyping.',
    image:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80&auto=format&fit=crop',
    category: 'EdTech',
    stage: 'prototyping',
    technology: 'Flutter, Firebase',
    project_url: '',
    demo_url: '',
    is_featured: false,
    display_order: 3,
    status: 'active',
  },
];

export default {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const names = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t.name));
    const hasStartups = names.some((n) => String(n).toLowerCase() === 'startups');

    if (!hasStartups) {
      await queryInterface.createTable('startups', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: { type: Sequelize.STRING(200), allowNull: false },
        slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
        tagline: { type: Sequelize.STRING(300), allowNull: true },
        description: { type: Sequelize.TEXT, allowNull: true },
        image: { type: Sequelize.STRING(500), allowNull: true },
        category: { type: Sequelize.STRING(100), allowNull: true },
        stage: {
          type: Sequelize.ENUM('idea', 'prototyping', 'development', 'beta', 'launched'),
          allowNull: false,
          defaultValue: 'idea',
        },
        technology: { type: Sequelize.STRING(500), allowNull: true },
        project_url: { type: Sequelize.STRING(500), allowNull: true },
        demo_url: { type: Sequelize.STRING(500), allowNull: true },
        is_featured: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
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

      await queryInterface.addIndex('startups', ['status']);
      await queryInterface.addIndex('startups', ['stage']);
      await queryInterface.addIndex('startups', ['display_order']);
    }

    const [existing] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM `startups` WHERE `deleted_at` IS NULL'
    );
    const count = Number(existing?.[0]?.count || 0);
    if (count > 0) return;

    const now = new Date();
    await queryInterface.bulkInsert(
      'startups',
      STARTUP_SEED.map((row) => ({
        ...row,
        created_at: now,
        updated_at: now,
      }))
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('startups');
  },
};
