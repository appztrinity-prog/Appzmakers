/**
 * Seeder: default site settings
 */
export default {
  async up(queryInterface) {
    const now = new Date();

    const settings = [
      {
        group: 'general',
        key: 'site_name',
        value: 'AppZ Makers',
        type: 'string',
        is_public: true,
        description: 'Website name displayed across the site',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'general',
        key: 'site_tagline',
        value: 'Innovative IT Solutions for Your Business',
        type: 'string',
        is_public: true,
        description: 'Site tagline / slogan',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'general',
        key: 'site_email',
        value: 'info@appzmakers.com',
        type: 'string',
        is_public: true,
        description: 'Primary contact email',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'general',
        key: 'site_phone',
        value: '+91 9876543210',
        type: 'string',
        is_public: true,
        description: 'Primary contact phone',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'general',
        key: 'site_address',
        value: 'India',
        type: 'text',
        is_public: true,
        description: 'Business address',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'social',
        key: 'facebook_url',
        value: '',
        type: 'string',
        is_public: true,
        description: 'Facebook page URL',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'social',
        key: 'linkedin_url',
        value: '',
        type: 'string',
        is_public: true,
        description: 'LinkedIn company URL',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'social',
        key: 'twitter_url',
        value: '',
        type: 'string',
        is_public: true,
        description: 'Twitter / X profile URL',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'social',
        key: 'instagram_url',
        value: '',
        type: 'string',
        is_public: true,
        description: 'Instagram profile URL',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'seo',
        key: 'default_meta_title',
        value: 'AppZ Makers — IT Services & Solutions',
        type: 'string',
        is_public: true,
        description: 'Default SEO meta title',
        created_at: now,
        updated_at: now,
      },
      {
        group: 'seo',
        key: 'default_meta_description',
        value:
          'AppZ Makers delivers custom software development, web & mobile apps, cloud solutions, and IT consulting.',
        type: 'text',
        is_public: true,
        description: 'Default SEO meta description',
        created_at: now,
        updated_at: now,
      },
    ];

    for (const setting of settings) {
      const existing = await queryInterface.sequelize.query(
        'SELECT id FROM settings WHERE `group` = :group AND `key` = :key LIMIT 1',
        {
          replacements: { group: setting.group, key: setting.key },
          type: queryInterface.sequelize.QueryTypes.SELECT,
        }
      );

      if (existing.length === 0) {
        await queryInterface.bulkInsert('settings', [setting]);
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('settings', {
      group: ['general', 'social', 'seo'],
    });
  },
};

