import { timestamps, softDelete } from './helpers.js';

const AWARD_SEED = [
  {
    title: 'Best Digital Transformation Partner',
    organization: 'TechWorld Awards',
    year: '2025',
    image:
      'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=400&q=80&auto=format&fit=crop',
    description: 'Recognized for excellence in digital transformation.',
    display_order: 1,
    status: 'active',
  },
  {
    title: 'Top SaaS Engineering Team',
    organization: 'Global IT Forum',
    year: '2024',
    image:
      'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=400&q=80&auto=format&fit=crop',
    description: 'Awarded for building scalable SaaS solutions.',
    display_order: 2,
    status: 'active',
  },
  {
    title: 'Excellence in Cloud Solutions',
    organization: 'Cloud Leadership Summit',
    year: '2023',
    image:
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&q=80&auto=format&fit=crop',
    description: 'Honored for outstanding cloud infrastructure designs.',
    display_order: 3,
    status: 'active',
  },
  {
    title: 'Innovation in AI Products',
    organization: 'AI Industry Awards',
    year: '2022',
    image:
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&q=80&auto=format&fit=crop',
    description: 'Recognized for pioneering AI integration.',
    display_order: 4,
    status: 'active',
  },
];

const PARTNER_SEED = [
  {
    name: 'Amazon Web Services',
    category: 'Cloud Partner',
    logo: 'https://images.unsplash.com/photo-1523474253046-8cd2748b5fd2?w=320&q=80&auto=format&fit=crop',
    website: 'https://aws.amazon.com',
    description: '',
    display_order: 1,
    status: 'active',
  },
  {
    name: 'Microsoft Azure',
    category: 'Cloud Partner',
    logo: 'https://images.unsplash.com/photo-1633419461186-7d40a38105ec?w=320&q=80&auto=format&fit=crop',
    website: 'https://azure.microsoft.com',
    description: '',
    display_order: 2,
    status: 'active',
  },
  {
    name: 'Google Cloud',
    category: 'Technology Partner',
    logo: 'https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=320&q=80&auto=format&fit=crop',
    website: 'https://cloud.google.com',
    description: '',
    display_order: 3,
    status: 'active',
  },
  {
    name: 'MongoDB',
    category: 'Technology Partner',
    logo: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=320&q=80&auto=format&fit=crop',
    website: 'https://www.mongodb.com',
    description: '',
    display_order: 4,
    status: 'active',
  },
  {
    name: 'Salesforce',
    category: 'Business Partner',
    logo: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=320&q=80&auto=format&fit=crop',
    website: 'https://www.salesforce.com',
    description: '',
    display_order: 5,
    status: 'active',
  },
  {
    name: 'Stripe',
    category: 'Business Partner',
    logo: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=320&q=80&auto=format&fit=crop',
    website: 'https://stripe.com',
    description: '',
    display_order: 6,
    status: 'active',
  },
];

const itemColumns = (Sequelize, extra) => ({
  id: {
    type: Sequelize.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  ...extra,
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

export default {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const names = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t.name));

    if (!names.includes('awards')) {
      await queryInterface.createTable(
        'awards',
        itemColumns(Sequelize, {
          title: { type: Sequelize.STRING(200), allowNull: false },
          organization: { type: Sequelize.STRING(200), allowNull: true },
          year: { type: Sequelize.STRING(20), allowNull: true },
          image: { type: Sequelize.STRING(500), allowNull: true },
          description: { type: Sequelize.TEXT, allowNull: true },
        })
      );
    }

    if (!names.includes('partners')) {
      await queryInterface.createTable(
        'partners',
        itemColumns(Sequelize, {
          name: { type: Sequelize.STRING(200), allowNull: false },
          category: { type: Sequelize.STRING(120), allowNull: true },
          logo: { type: Sequelize.STRING(500), allowNull: true },
          website: { type: Sequelize.STRING(500), allowNull: true },
          description: { type: Sequelize.TEXT, allowNull: true },
        })
      );
    }

    const now = new Date();
    const [awardCount] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS total FROM awards'
    );
    if (Number(awardCount?.[0]?.total || 0) === 0) {
      await queryInterface.bulkInsert(
        'awards',
        AWARD_SEED.map((row) => ({ ...row, created_at: now, updated_at: now }))
      );
    }

    const [partnerCount] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS total FROM partners'
    );
    if (Number(partnerCount?.[0]?.total || 0) === 0) {
      await queryInterface.bulkInsert(
        'partners',
        PARTNER_SEED.map((row) => ({ ...row, created_at: now, updated_at: now }))
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('partners');
    await queryInterface.dropTable('awards');
  },
};
