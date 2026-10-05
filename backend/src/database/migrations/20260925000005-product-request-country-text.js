export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('product_requests', 'country', {
      type: Sequelize.STRING(100),
      allowNull: true,
      after: 'product_id',
    });

    // Backfill from countries table when possible
    await queryInterface.sequelize.query(`
      UPDATE product_requests pr
      INNER JOIN countries c ON c.id = pr.country_id
      SET pr.country = c.country_name
      WHERE pr.country IS NULL OR pr.country = ''
    `);

    await queryInterface.sequelize.query(`
      UPDATE product_requests
      SET country = 'Unknown'
      WHERE country IS NULL OR country = ''
    `);

    await queryInterface.changeColumn('product_requests', 'country', {
      type: Sequelize.STRING(100),
      allowNull: false,
    });

    // Drop FK + column country_id
    const [fks] = await queryInterface.sequelize.query(`
      SELECT CONSTRAINT_NAME
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'product_requests'
        AND COLUMN_NAME = 'country_id'
        AND REFERENCED_TABLE_NAME IS NOT NULL
    `);

    for (const row of fks || []) {
      const name = row.CONSTRAINT_NAME || row.constraint_name;
      if (name) {
        await queryInterface.sequelize.query(
          `ALTER TABLE product_requests DROP FOREIGN KEY \`${name}\``
        );
      }
    }

    try {
      await queryInterface.removeIndex('product_requests', 'product_requests_country_id');
    } catch {
      /* ignore */
    }

    await queryInterface.removeColumn('product_requests', 'country_id');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn('product_requests', 'country_id', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      after: 'product_id',
    });

    await queryInterface.removeColumn('product_requests', 'country');
  },
};
