/**
 * Add `contact` to faqs.section ENUM for Contact Us page FAQs.
 * Seeds default contact FAQs if none exist for that section.
 */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE \`faqs\`
      MODIFY COLUMN \`section\`
      ENUM('home', 'services', 'careers', 'all', 'contact')
      NOT NULL
      DEFAULT 'home'
    `);

    const [existing] = await queryInterface.sequelize.query(`
      SELECT COUNT(*) AS count FROM \`faqs\`
      WHERE \`section\` = 'contact' AND \`deleted_at\` IS NULL
    `);
    const count = Number(existing?.[0]?.count || 0);
    if (count > 0) return;

    const now = new Date();
    await queryInterface.bulkInsert('faqs', [
      {
        question: 'How quickly will you respond to my inquiry?',
        answer: 'We typically respond within 24 hours on business days.',
        section: 'contact',
        is_featured: false,
        display_order: 1,
        status: 'published',
        created_at: now,
        updated_at: now,
      },
      {
        question: 'Do you offer free consultation?',
        answer: 'Yes, we offer a free initial consultation to understand your goals and recommend next steps.',
        section: 'contact',
        is_featured: false,
        display_order: 2,
        status: 'published',
        created_at: now,
        updated_at: now,
      },
      {
        question: 'What types of projects do you work on?',
        answer: 'We work on a wide variety of web and mobile applications, product builds, and digital transformation projects.',
        section: 'contact',
        is_featured: false,
        display_order: 3,
        status: 'published',
        created_at: now,
        updated_at: now,
      },
      {
        question: 'How much does it cost to start a project?',
        answer: 'Costs vary depending on the scope of the project. Share your requirements and we will provide a tailored estimate.',
        section: 'contact',
        is_featured: false,
        display_order: 4,
        status: 'published',
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      UPDATE \`faqs\` SET \`section\` = 'all' WHERE \`section\` = 'contact'
    `);
    await queryInterface.sequelize.query(`
      ALTER TABLE \`faqs\`
      MODIFY COLUMN \`section\`
      ENUM('home', 'services', 'careers', 'all')
      NOT NULL
      DEFAULT 'home'
    `);
  },
};
