/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface) {
    const [existing] = await queryInterface.sequelize.query(
      'SELECT id FROM website_settings LIMIT 1'
    );

    if (existing.length > 0) {
      console.log('Website settings already exist — skipping seed.');
      return;
    }

    const now = new Date();

    await queryInterface.bulkInsert('website_settings', [
      {
        company_name: 'AppZ Makers',
        company_tagline: 'Innovative IT Solutions for Your Business',
        company_description:
          'AppZ Makers delivers custom software development, web & mobile apps, cloud solutions, and IT consulting.',
        company_logo: null,
        favicon: null,
        contact_email: 'info@appzmakers.com',
        support_email: 'support@appzmakers.com',
        phone_number: '+91 9876543210',
        whatsapp_number: '+91 9876543210',
        address: 'Business District',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        postal_code: '400001',
        google_map_embed: null,
        business_hours: JSON.stringify({
          monday: '09:00 - 18:00',
          tuesday: '09:00 - 18:00',
          wednesday: '09:00 - 18:00',
          thursday: '09:00 - 18:00',
          friday: '09:00 - 18:00',
          saturday: '10:00 - 14:00',
          sunday: 'Closed',
        }),
        facebook: '',
        instagram: '',
        linkedin: '',
        youtube: '',
        x: '',
        github: '',
        website: 'https://appzmakers.com',
        primary_color: '#0F766E',
        secondary_color: '#134E4A',
        copyright_text: `© ${now.getFullYear()} AppZ Makers. All rights reserved.`,
        privacy_policy_url: '/privacy-policy',
        terms_url: '/terms',
        default_meta_title: 'AppZ Makers — IT Services & Solutions',
        default_meta_description:
          'AppZ Makers delivers custom software development, web & mobile apps, cloud solutions, and IT consulting.',
        default_meta_keywords:
          'IT services, software development, web development, mobile apps, AppZ Makers',
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('website_settings', null, {});
  },
};
