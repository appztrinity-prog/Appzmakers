import { timestamps, softDelete } from './helpers.js';

const SEED = [
  {
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    display_order: 1,
    content: `AppZ Makers ("we", "us", or "our") respects your privacy and is committed to protecting the personal information you share with us.

Information we collect
We may collect your name, email address, phone number, company details, and any information you submit through contact, consultation, career, or newsletter forms.

How we use information
We use this information to respond to enquiries, provide services, process applications, send updates you requested, and improve our website.

Sharing
We do not sell your personal information. We may share it with trusted service providers who help us operate our business, or when required by law.

Data security
We take reasonable technical and organisational measures to protect your information. No method of transmission over the internet is completely secure.

Your rights
You may request access, correction, or deletion of your personal data by contacting us using the details on our Contact page.

Updates
We may update this policy from time to time. The latest version will always be available on this page.`,
  },
  {
    title: 'Terms & Conditions',
    slug: 'terms',
    display_order: 2,
    content: `These Terms & Conditions govern your use of the AppZ Makers website and related services.

Use of the website
You agree to use this website lawfully and not to attempt to disrupt, misuse, or copy our content without permission.

Services
Descriptions of our services, products, and case studies are provided for information. Project scope, timelines, and fees are confirmed in a separate agreement.

Intellectual property
All website content, branding, and materials remain the property of AppZ Makers unless otherwise stated.

Limitation of liability
To the fullest extent permitted by law, AppZ Makers is not liable for indirect or consequential loss arising from use of this website.

Governing law
These terms are governed by the laws of Sri Lanka, unless a signed contract states otherwise.

Contact
If you have questions about these terms, please contact us through the Contact page.`,
  },
];

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const tableNames = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t.name));
    if (!tableNames.includes('legal_pages')) {
      await queryInterface.createTable('legal_pages', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: { type: Sequelize.STRING(200), allowNull: false },
        slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
        content: { type: Sequelize.TEXT('long'), allowNull: false },
        display_order: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
        },
        status: {
          type: Sequelize.ENUM('draft', 'published', 'archived'),
          allowNull: false,
          defaultValue: 'draft',
        },
        created_by: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
        updated_by: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
        ...timestamps(Sequelize),
        ...softDelete(Sequelize),
      });
    }

    const addIndexSafe = async (fields, name) => {
      try {
        await queryInterface.addIndex('legal_pages', fields, { name });
      } catch (err) {
        if (!/Duplicate key name/i.test(err.message || '')) throw err;
      }
    };

    await addIndexSafe(['status'], 'legal_pages_status');
    await addIndexSafe(['display_order'], 'legal_pages_display_order');

    const [existingRows] = await queryInterface.sequelize.query(
      "SELECT `slug` FROM `legal_pages` WHERE `slug` IN ('privacy-policy', 'terms')"
    );
    const existingSlugs = new Set((existingRows || []).map((row) => row.slug));
    const now = new Date();
    const toInsert = SEED.filter((row) => !existingSlugs.has(row.slug)).map((row) => ({
      ...row,
      status: 'published',
      created_at: now,
      updated_at: now,
    }));
    if (toInsert.length) {
      await queryInterface.bulkInsert('legal_pages', toInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('legal_pages');
  },
};
