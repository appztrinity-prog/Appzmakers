/**
 * Seeder: default super admin account
 *
 * Default credentials (CHANGE IN PRODUCTION):
 *   email:    admin@appzmakers.com
 *   password: Admin@12345
 */
import bcrypt from 'bcrypt';

export default {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      "SELECT id FROM admins WHERE email = 'admin@appzmakers.com' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (existing.length > 0) {
      console.log('Default admin already exists — skipping seed.');
      return;
    }

    const hashedPassword = await bcrypt.hash('Admin@12345', 12);

    await queryInterface.bulkInsert('admins', [
      {
        full_name: 'Super Admin',
        email: 'admin@appzmakers.com',
        password: hashedPassword,
        role: 'super_admin',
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
      email: 'admin@appzmakers.com',
    });
  },
};

