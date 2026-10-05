import { timestamps, softDelete } from './helpers.js';

const addIndexSafe = async (queryInterface, table, fields, options = {}) => {
  try {
    await queryInterface.addIndex(table, fields, options);
  } catch (err) {
    const msg = String(err?.message || err);
    if (!msg.includes('Duplicate') && !msg.includes('already exists')) {
      throw err;
    }
  }
};

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('email_otp_challenges', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      email: { type: Sequelize.STRING(191), allowNull: false },
      purpose: {
        type: Sequelize.ENUM('product_book_demo', 'product_order'),
        allowNull: false,
      },
      otp_hash: { type: Sequelize.STRING(64), allowNull: false },
      attempts: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      expires_at: { type: Sequelize.DATE, allowNull: false },
      verified_token_hash: { type: Sequelize.STRING(64), allowNull: true },
      verified_expires_at: { type: Sequelize.DATE, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await addIndexSafe(queryInterface, 'email_otp_challenges', ['email', 'purpose']);
    await addIndexSafe(queryInterface, 'email_otp_challenges', ['expires_at']);

    await queryInterface.createTable('product_requests', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      request_number: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      request_type: {
        type: Sequelize.ENUM('book_demo', 'order_product'),
        allowNull: false,
      },
      product_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'products', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      country_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'countries', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      full_name: { type: Sequelize.STRING(150), allowNull: false },
      email: { type: Sequelize.STRING(191), allowNull: false },
      phone: { type: Sequelize.STRING(30), allowNull: false },
      company_details: { type: Sequelize.TEXT, allowNull: false },
      address: { type: Sequelize.TEXT, allowNull: false },
      email_verified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      status: {
        type: Sequelize.ENUM(
          'submitted',
          'under_review',
          'contacted',
          'completed',
          'cancelled'
        ),
        allowNull: false,
        defaultValue: 'submitted',
      },
      admin_remarks: { type: Sequelize.TEXT, allowNull: true },
      ...timestamps(Sequelize),
      ...softDelete(Sequelize),
    });

    await addIndexSafe(queryInterface, 'product_requests', ['request_number']);
    await addIndexSafe(queryInterface, 'product_requests', ['request_type']);
    await addIndexSafe(queryInterface, 'product_requests', ['product_id']);
    await addIndexSafe(queryInterface, 'product_requests', ['country_id']);
    await addIndexSafe(queryInterface, 'product_requests', ['status']);
    await addIndexSafe(queryInterface, 'product_requests', ['email']);
    await addIndexSafe(queryInterface, 'product_requests', ['created_at']);

    await queryInterface.changeColumn('dashboard_notifications', 'type', {
      type: Sequelize.ENUM('consultation_booking', 'product_request', 'system'),
      allowNull: false,
      defaultValue: 'system',
    });
  },

  async down(queryInterface) {
    await queryInterface.changeColumn('dashboard_notifications', 'type', {
      type: Sequelize.ENUM('consultation_booking', 'system'),
      allowNull: false,
      defaultValue: 'system',
    });
    await queryInterface.dropTable('product_requests');
    await queryInterface.dropTable('email_otp_challenges');
  },
};
