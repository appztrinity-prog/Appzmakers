/**
 * Seeder: default manager account (full admin access except website settings)
 *
 * Default credentials (CHANGE IN PRODUCTION):
 *   email:    manager@appzmakers.com
 *   password: Manager@12345
 */
import bcrypt from 'bcrypt';

export default {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      "SELECT id FROM admins WHERE email = 'manager@appzmakers.com' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (existing.length > 0) {
      console.log('Default manager already exists — skipping seed.');
      return;
    }

    const hashedPassword = await bcrypt.hash('Manager@12345', 12);

    await queryInterface.bulkInsert('admins', [
      {
        full_name: 'Operations Manager',
        email: 'manager@appzmakers.com',
        password: hashedPassword,
        role: 'manager',
        profile_image: null,
        is_active: true,
        last_login: null,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('admins', {
      email: 'manager@appzmakers.com',
    });
  },
};
