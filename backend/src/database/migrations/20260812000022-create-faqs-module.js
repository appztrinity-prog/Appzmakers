import { timestamps, softDelete } from './helpers.js';

const SEED = [
  {
    question: 'What services does AppZ Makers offer?',
    answer:
      'We offer Web Application Development, Mobile Application Development, UI/UX Design, Data Analytics, Digital Marketing, Cloud Solutions, Software Maintenance, and AI Solutions.',
    section: 'home',
    is_featured: 1,
    display_order: 1,
  },
  {
    question: 'How long does a typical project take?',
    answer:
      'Project timelines vary by scope. MVPs typically take 6–10 weeks, while enterprise platforms may require 3–6 months with phased delivery.',
    section: 'home',
    is_featured: 1,
    display_order: 2,
  },
  {
    question: 'Do you provide ongoing support and maintenance?',
    answer:
      'Yes. We offer 24/7 support, performance monitoring, security updates, and long-term maintenance packages.',
    section: 'home',
    is_featured: 1,
    display_order: 3,
  },
  {
    question: 'Can you work with our existing technology stack?',
    answer:
      'Absolutely. Our teams integrate with your current systems and recommend improvements only where they create measurable value.',
    section: 'home',
    is_featured: 0,
    display_order: 4,
  },
  {
    question: 'How do we get started with a project?',
    answer:
      'Book a free consultation. We will review your goals, define a roadmap, and provide a transparent quotation.',
    section: 'home',
    is_featured: 0,
    display_order: 5,
  },
  {
    question: 'What technologies do you use?',
    answer:
      'We use modern stacks including React, Node.js, Next.js, Python, Flutter, AWS, Azure, and enterprise integration tools based on project scope.',
    section: 'services',
    is_featured: 0,
    display_order: 1,
  },
  {
    question: 'How long does development take?',
    answer:
      'Typical projects range from 6 to 16 weeks depending on complexity, integrations, and delivery phases.',
    section: 'services',
    is_featured: 0,
    display_order: 2,
  },
  {
    question: 'Do you provide maintenance?',
    answer:
      'Yes. We provide ongoing maintenance, monitoring, security updates, and SLA-based support.',
    section: 'services',
    is_featured: 0,
    display_order: 3,
  },
  {
    question: 'Can I request custom software?',
    answer:
      'Absolutely. Every engagement is tailored to your workflows, goals, and scalability needs.',
    section: 'services',
    is_featured: 0,
    display_order: 4,
  },
  {
    question: 'What industries do you serve?',
    answer:
      'We work across healthcare, finance, education, logistics, retail, real estate, and enterprise SaaS.',
    section: 'services',
    is_featured: 0,
    display_order: 5,
  },
  {
    question: 'How can I apply?',
    answer:
      'Select an open position and click Apply Now to submit your profile and resume.',
    section: 'careers',
    is_featured: 0,
    display_order: 1,
  },
  {
    question: 'Can fresh graduates apply?',
    answer:
      'Yes. We offer internship and entry-level opportunities for motivated graduates.',
    section: 'careers',
    is_featured: 0,
    display_order: 2,
  },
  {
    question: 'Do you offer internships?',
    answer:
      'Yes, we offer internships across engineering, design, QA, marketing, and business.',
    section: 'careers',
    is_featured: 0,
    display_order: 3,
  },
  {
    question: 'Is remote work available?',
    answer:
      'We offer hybrid and remote-friendly options depending on the role and team.',
    section: 'careers',
    is_featured: 0,
    display_order: 4,
  },
  {
    question: 'What is your interview process?',
    answer:
      'Our process typically includes application review, technical discussion, HR round, and offer.',
    section: 'careers',
    is_featured: 0,
    display_order: 5,
  },
];

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('faqs', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      question: { type: Sequelize.STRING(500), allowNull: false },
      answer: { type: Sequelize.TEXT, allowNull: false },
      section: {
        type: Sequelize.ENUM('home', 'services', 'careers', 'all'),
        allowNull: false,
        defaultValue: 'home',
      },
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
        type: Sequelize.ENUM('draft', 'published', 'archived'),
        allowNull: false,
        defaultValue: 'draft',
      },
      created_by: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      updated_by: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await queryInterface.addIndex('faqs', ['status'], { name: 'faqs_status' });
    await queryInterface.addIndex('faqs', ['section'], { name: 'faqs_section' });
    await queryInterface.addIndex('faqs', ['is_featured'], {
      name: 'faqs_is_featured',
    });
    await queryInterface.addIndex('faqs', ['display_order'], {
      name: 'faqs_display_order',
    });

    const now = new Date();
    await queryInterface.bulkInsert(
      'faqs',
      SEED.map((row) => ({
        ...row,
        status: 'published',
        created_at: now,
        updated_at: now,
      }))
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('faqs');
  },
};
