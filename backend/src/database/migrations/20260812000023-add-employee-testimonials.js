/**
 * Add testimonial_type + experience for employee testimonials on careers page.
 */
const SEED = [
  {
    client_name: 'Nimal Perera',
    designation: 'Senior Frontend Engineer',
    company_name: 'AppZ Makers',
    experience: '4 Years',
    testimonial:
      'AppZ Makers gave me the freedom to build impactful products with a strong engineering culture.',
    client_photo:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80&auto=format&fit=crop',
    rating: 5,
    testimonial_type: 'employee',
    status: 'published',
    is_featured: 0,
    is_verified: 1,
    display_order: 1,
  },
  {
    client_name: 'Aisha Fernando',
    designation: 'Product Designer',
    company_name: 'AppZ Makers',
    experience: '3 Years',
    testimonial:
      'The team values design thinking and collaboration. I have grown rapidly in both craft and leadership.',
    client_photo:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80&auto=format&fit=crop',
    rating: 5,
    testimonial_type: 'employee',
    status: 'published',
    is_featured: 0,
    is_verified: 1,
    display_order: 2,
  },
  {
    client_name: 'Daniel Cruz',
    designation: 'DevOps Engineer',
    company_name: 'AppZ Makers',
    experience: '5 Years',
    testimonial:
      'We solve challenging enterprise problems with modern cloud and DevOps practices every day.',
    client_photo:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&q=80&auto=format&fit=crop',
    rating: 5,
    testimonial_type: 'employee',
    status: 'published',
    is_featured: 0,
    is_verified: 1,
    display_order: 3,
  },
];

export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('testimonials');

    if (!table.testimonial_type) {
      await queryInterface.addColumn('testimonials', 'testimonial_type', {
        type: Sequelize.ENUM('client', 'employee'),
        allowNull: false,
        defaultValue: 'client',
      });
    }

    const tableAfter = await queryInterface.describeTable('testimonials');
    if (!tableAfter.experience) {
      await queryInterface.addColumn('testimonials', 'experience', {
        type: Sequelize.STRING(100),
        allowNull: true,
      });
    }

    await queryInterface.addIndex('testimonials', ['testimonial_type'], {
      name: 'idx_testimonials_type',
    });

    const [existing] = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM testimonials WHERE testimonial_type = 'employee'`
    );
    const count = Number(existing[0]?.count || 0);
    if (count === 0) {
      const now = new Date();
      await queryInterface.bulkInsert(
        'testimonials',
        SEED.map((row) => ({
          ...row,
          created_at: now,
          updated_at: now,
        }))
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      `DELETE FROM testimonials WHERE testimonial_type = 'employee'`
    );
    await queryInterface.removeIndex('testimonials', 'idx_testimonials_type');
    await queryInterface.removeColumn('testimonials', 'experience');
    await queryInterface.removeColumn('testimonials', 'testimonial_type');
  },
};
