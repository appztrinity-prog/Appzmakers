/**
 * Extend email_otp_challenges.purpose ENUM to support admin security OTP flows
 * (change email, change password, forgot password).
 */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('email_otp_challenges', 'purpose', {
      type: Sequelize.ENUM(
        'product_book_demo',
        'product_order',
        'admin_change_email',
        'admin_change_password',
        'admin_forgot_password'
      ),
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('email_otp_challenges', 'purpose', {
      type: Sequelize.ENUM('product_book_demo', 'product_order'),
      allowNull: false,
    });
  },
};
