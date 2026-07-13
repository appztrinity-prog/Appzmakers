/**
 * Seeder: default service categories
 */
export default {
  async up(queryInterface) {
    const now = new Date();

    const categories = [
      {
        name: 'Web Development',
        slug: 'web-development',
        description: 'Custom websites and web applications',
        icon: 'globe',
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Mobile Development',
        slug: 'mobile-development',
        description: 'iOS and Android mobile applications',
        icon: 'smartphone',
        sort_order: 2,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Cloud Solutions',
        slug: 'cloud-solutions',
        description: 'Cloud infrastructure and DevOps services',
        icon: 'cloud',
        sort_order: 3,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'UI/UX Design',
        slug: 'ui-ux-design',
        description: 'User interface and experience design',
        icon: 'palette',
        sort_order: 4,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'IT Consulting',
        slug: 'it-consulting',
        description: 'Technology strategy and consulting',
        icon: 'briefcase',
        sort_order: 5,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ];

    for (const cat of categories) {
      const existing = await queryInterface.sequelize.query(
        'SELECT id FROM service_categories WHERE slug = :slug LIMIT 1',
        {
          replacements: { slug: cat.slug },
          type: queryInterface.sequelize.QueryTypes.SELECT,
        }
      );

      if (existing.length === 0) {
        await queryInterface.bulkInsert('service_categories', [cat]);
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('service_categories', {
      slug: [
        'web-development',
        'mobile-development',
        'cloud-solutions',
        'ui-ux-design',
        'it-consulting',
      ],
    });
  },
};

