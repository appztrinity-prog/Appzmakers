/**
 * Migration: align services table with Services Management module schema.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('services');

    // --- Expand status enum, migrate values, then narrow ---
    await queryInterface.sequelize.query(`
      ALTER TABLE \`services\`
      MODIFY COLUMN \`status\`
      ENUM('draft', 'published', 'archived', 'active', 'inactive')
      NOT NULL DEFAULT 'draft'
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`services\` SET \`status\` = 'active' WHERE \`status\` = 'published'
    `);
    await queryInterface.sequelize.query(`
      UPDATE \`services\` SET \`status\` = 'inactive' WHERE \`status\` = 'archived'
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE \`services\`
      MODIFY COLUMN \`status\`
      ENUM('active', 'inactive', 'draft')
      NOT NULL DEFAULT 'draft'
    `);

    // description required going forward — fill nulls first
    await queryInterface.sequelize.query(`
      UPDATE \`services\`
      SET \`description\` = COALESCE(NULLIF(\`description\`, ''), \`title\`)
      WHERE \`description\` IS NULL OR \`description\` = ''
    `);

    await queryInterface.changeColumn('services', 'description', {
      type: Sequelize.TEXT('long'),
      allowNull: false,
    });

    await queryInterface.changeColumn('services', 'icon', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });

    // Rename sort_order → display_order
    if (table.sort_order && !table.display_order) {
      await queryInterface.renameColumn('services', 'sort_order', 'display_order');
    } else if (!table.display_order) {
      await queryInterface.addColumn('services', 'display_order', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }

    // Rename meta_* → seo_*
    if (table.meta_title && !table.seo_title) {
      await queryInterface.renameColumn('services', 'meta_title', 'seo_title');
    } else if (!table.seo_title) {
      await queryInterface.addColumn('services', 'seo_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    if (table.meta_description && !table.seo_description) {
      await queryInterface.renameColumn(
        'services',
        'meta_description',
        'seo_description'
      );
    } else if (!table.seo_description) {
      await queryInterface.addColumn('services', 'seo_description', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    if (table.meta_keywords && !table.seo_keywords) {
      await queryInterface.renameColumn(
        'services',
        'meta_keywords',
        'seo_keywords'
      );
    } else if (!table.seo_keywords) {
      await queryInterface.addColumn('services', 'seo_keywords', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    const refreshed = await queryInterface.describeTable('services');

    if (!refreshed.banner_image) {
      await queryInterface.addColumn('services', 'banner_image', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    if (!refreshed.technologies) {
      await queryInterface.addColumn('services', 'technologies', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }

    if (!refreshed.starting_price) {
      await queryInterface.addColumn('services', 'starting_price', {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      });
    }

    if (!refreshed.created_by) {
      await queryInterface.addColumn('services', 'created_by', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    if (!refreshed.updated_by) {
      await queryInterface.addColumn('services', 'updated_by', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // Indexes
    try {
      await queryInterface.addIndex('services', ['display_order'], {
        name: 'services_display_order',
      });
    } catch {
      /* index may already exist */
    }
  },

  async down(queryInterface, Sequelize) {
    // Best-effort reverse — restore previous column names / enum
    const table = await queryInterface.describeTable('services');

    if (table.created_by) {
      await queryInterface.removeColumn('services', 'created_by');
    }
    if (table.updated_by) {
      await queryInterface.removeColumn('services', 'updated_by');
    }
    if (table.starting_price) {
      await queryInterface.removeColumn('services', 'starting_price');
    }
    if (table.technologies) {
      await queryInterface.removeColumn('services', 'technologies');
    }
    if (table.banner_image) {
      await queryInterface.removeColumn('services', 'banner_image');
    }

    if (table.seo_title && !table.meta_title) {
      await queryInterface.renameColumn('services', 'seo_title', 'meta_title');
    }
    if (table.seo_description && !table.meta_description) {
      await queryInterface.renameColumn(
        'services',
        'seo_description',
        'meta_description'
      );
    }
    if (table.seo_keywords && !table.meta_keywords) {
      await queryInterface.renameColumn(
        'services',
        'seo_keywords',
        'meta_keywords'
      );
    }
    if (table.display_order && !table.sort_order) {
      await queryInterface.renameColumn('services', 'display_order', 'sort_order');
    }

    await queryInterface.sequelize.query(`
      ALTER TABLE \`services\`
      MODIFY COLUMN \`status\`
      ENUM('active', 'inactive', 'draft', 'published', 'archived')
      NOT NULL DEFAULT 'draft'
    `);
    await queryInterface.sequelize.query(`
      UPDATE \`services\` SET \`status\` = 'published' WHERE \`status\` = 'active'
    `);
    await queryInterface.sequelize.query(`
      UPDATE \`services\` SET \`status\` = 'archived' WHERE \`status\` = 'inactive'
    `);
    await queryInterface.sequelize.query(`
      ALTER TABLE \`services\`
      MODIFY COLUMN \`status\`
      ENUM('draft', 'published', 'archived')
      NOT NULL DEFAULT 'draft'
    `);

    await queryInterface.changeColumn('services', 'description', {
      type: Sequelize.TEXT('long'),
      allowNull: true,
    });
  },
};
