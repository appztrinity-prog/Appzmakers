/**
 * Expand directors into a full public portfolio profile.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('directors');

    const columns = {
      banner_image: { type: Sequelize.STRING(500), allowNull: true },
      tagline: { type: Sequelize.STRING(255), allowNull: true },
      biography: { type: Sequelize.TEXT, allowNull: true },
      quote: { type: Sequelize.STRING(500), allowNull: true },
      email: { type: Sequelize.STRING(191), allowNull: true },
      phone: { type: Sequelize.STRING(30), allowNull: true },
      location: { type: Sequelize.STRING(255), allowNull: true },
      website: { type: Sequelize.STRING(500), allowNull: true },
      twitter: { type: Sequelize.STRING(500), allowNull: true },
      facebook: { type: Sequelize.STRING(500), allowNull: true },
      instagram: { type: Sequelize.STRING(500), allowNull: true },
      youtube: { type: Sequelize.STRING(500), allowNull: true },
      experience_years: { type: Sequelize.DECIMAL(4, 1), allowNull: true },
      education: { type: Sequelize.JSON, allowNull: true },
      experience: { type: Sequelize.JSON, allowNull: true },
      achievements: { type: Sequelize.JSON, allowNull: true },
      specialties: { type: Sequelize.JSON, allowNull: true },
    };

    for (const [name, definition] of Object.entries(columns)) {
      if (!table[name]) {
        await queryInterface.addColumn('directors', name, definition);
      }
    }

    const [rows] = await queryInterface.sequelize.query(
      'SELECT id FROM directors WHERE deleted_at IS NULL ORDER BY display_order ASC, id ASC LIMIT 2'
    );
    const primaryId = rows?.[0]?.id;
    if (!primaryId) return;

    await queryInterface.sequelize.query(
      `UPDATE directors SET
        tagline = :tagline,
        biography = :biography,
        quote = :quote,
        email = :email,
        phone = :phone,
        location = :location,
        website = :website,
        linkedin = :linkedin,
        experience_years = :experienceYears,
        banner_image = :bannerImage,
        education = :education,
        experience = :experience,
        achievements = :achievements,
        specialties = :specialties,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = :id`,
      {
        replacements: {
          id: primaryId,
          tagline: 'Building future-ready digital enterprises',
          biography:
            'A visionary technology leader with a proven record of scaling software products, mentoring high-performing teams, and partnering with global enterprises. Focused on innovation, operational excellence, and long-term client success.',
          quote: 'Great software is built by people who care about outcomes, not just output.',
          email: 'director@appzmakers.com',
          phone: '+1 (555) 123-4567',
          location: 'Silicon Valley, CA',
          website: 'https://appzmakers.com',
          linkedin: 'https://linkedin.com/in/appz-director',
          experienceYears: 18,
          bannerImage:
            'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&q=80&auto=format&fit=crop',
          education: JSON.stringify([
            {
              degree: 'MBA, Strategy & Leadership',
              institution: 'Stanford Graduate School of Business',
              year: '2012',
              description: 'Focus on technology entrepreneurship and global markets.',
            },
            {
              degree: 'BSc Computer Science',
              institution: 'University of California, Berkeley',
              year: '2006',
              description: 'Software engineering, distributed systems, and product design.',
            },
          ]),
          experience: JSON.stringify([
            {
              title: 'Director',
              company: 'AppZ Makers',
              period: '2018 — Present',
              description:
                'Leads company strategy, product vision, and enterprise delivery across web, mobile, and cloud platforms.',
            },
            {
              title: 'Head of Engineering',
              company: 'Northstar Digital',
              period: '2012 — 2018',
              description:
                'Built and scaled engineering teams delivering SaaS platforms for Fortune 500 clients.',
            },
          ]),
          achievements: JSON.stringify([
            {
              title: '250+ enterprise projects delivered',
              year: '2024',
              description: 'Guided multi-market digital transformation programs.',
            },
            {
              title: 'Global expansion across 20+ countries',
              year: '2022',
              description: 'Established delivery partnerships and client success hubs.',
            },
          ]),
          specialties: JSON.stringify([
            'Digital Transformation',
            'Product Strategy',
            'Enterprise Architecture',
            'Team Leadership',
            'Cloud & AI',
          ]),
        },
      }
    );

    const extraIds = (rows || []).slice(1).map((row) => row.id);
    if (extraIds.length) {
      await queryInterface.sequelize.query(
        `UPDATE directors SET status = 'inactive', updated_at = CURRENT_TIMESTAMP WHERE id IN (${extraIds.join(',')})`
      );
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('directors');
    const columns = [
      'banner_image',
      'tagline',
      'biography',
      'quote',
      'email',
      'phone',
      'location',
      'website',
      'twitter',
      'facebook',
      'instagram',
      'youtube',
      'experience_years',
      'education',
      'experience',
      'achievements',
      'specialties',
    ];
    for (const name of columns) {
      if (table[name]) {
        await queryInterface.removeColumn('directors', name);
      }
    }
  },
};
