/**
 * Migration: align careers table with Careers & Vacancies Management schema.
 * Table name remains `careers` to preserve job_applications.career_id.
 */
export default {
  async up(queryInterface, Sequelize) {
    let table = await queryInterface.describeTable('careers');

    // title → job_title
    if (table.title && !table.job_title) {
      await queryInterface.renameColumn('careers', 'title', 'job_title');
    } else if (!table.job_title) {
      await queryInterface.addColumn('careers', 'job_title', {
        type: Sequelize.STRING(255),
        allowNull: false,
        defaultValue: 'Untitled Vacancy',
      });
    }

    table = await queryInterface.describeTable('careers');
    if (table.description && !table.job_description) {
      await queryInterface.renameColumn(
        'careers',
        'description',
        'job_description'
      );
    } else if (!table.job_description) {
      await queryInterface.addColumn('careers', 'job_description', {
        type: Sequelize.TEXT('long'),
        allowNull: true,
      });
    }

    table = await queryInterface.describeTable('careers');
    if (table.sort_order && !table.display_order) {
      await queryInterface.renameColumn(
        'careers',
        'sort_order',
        'display_order'
      );
    } else if (!table.display_order) {
      await queryInterface.addColumn('careers', 'display_order', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('careers');
      if (!current[name]) {
        await queryInterface.addColumn('careers', name, definition);
      }
    };

    await addIfMissing('experience_required', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('education', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
    await addIfMissing('vacancy_count', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 1,
    });
    await addIfMissing('work_mode', {
      type: Sequelize.ENUM('remote', 'hybrid', 'on_site'),
      allowNull: false,
      defaultValue: 'on_site',
    });
    await addIfMissing('salary_type', {
      type: Sequelize.ENUM('fixed', 'range', 'negotiable', 'confidential'),
      allowNull: false,
      defaultValue: 'negotiable',
    });
    await addIfMissing('minimum_salary', {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: true,
    });
    await addIfMissing('maximum_salary', {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: true,
    });
    await addIfMissing('currency', {
      type: Sequelize.STRING(10),
      allowNull: false,
      defaultValue: 'LKR',
    });
    await addIfMissing('short_description', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('benefits', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await addIfMissing('skills', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await addIfMissing('technologies', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await addIfMissing('joining_date', {
      type: Sequelize.DATEONLY,
      allowNull: true,
    });
    await addIfMissing('status', {
      type: Sequelize.ENUM('draft', 'published', 'closed', 'archived'),
      allowNull: false,
      defaultValue: 'draft',
    });
    await addIfMissing('is_featured', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing('seo_title', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
    await addIfMissing('seo_description', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('seo_keywords', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('canonical_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('created_by', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'admins', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await addIfMissing('updated_by', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'admins', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    // Map legacy remote employment → work_mode + full_time
    await queryInterface.sequelize.query(`
      UPDATE \`careers\`
      SET \`work_mode\` = 'remote'
      WHERE \`employment_type\` = 'remote'
    `);
    await queryInterface.sequelize.query(`
      UPDATE \`careers\`
      SET \`employment_type\` = 'full_time'
      WHERE \`employment_type\` = 'remote'
    `);

    // Expand employment_type enum
    await queryInterface.sequelize.query(`
      ALTER TABLE \`careers\`
      MODIFY COLUMN \`employment_type\`
      ENUM(
        'full_time',
        'part_time',
        'internship',
        'contract',
        'freelance',
        'temporary',
        'remote'
      )
      NOT NULL DEFAULT 'full_time'
    `);
    await queryInterface.sequelize.query(`
      ALTER TABLE \`careers\`
      MODIFY COLUMN \`employment_type\`
      ENUM(
        'full_time',
        'part_time',
        'internship',
        'contract',
        'freelance',
        'temporary'
      )
      NOT NULL DEFAULT 'full_time'
    `);

    // Map is_active → status
    table = await queryInterface.describeTable('careers');
    if (table.is_active) {
      await queryInterface.sequelize.query(`
        UPDATE \`careers\`
        SET \`status\` = CASE
          WHEN \`is_active\` = 1 THEN 'published'
          ELSE 'closed'
        END
      `);
    }

    // Backfill required textual fields
    await queryInterface.sequelize.query(`
      UPDATE \`careers\`
      SET
        \`department\` = COALESCE(NULLIF(\`department\`, ''), 'General'),
        \`location\` = COALESCE(NULLIF(\`location\`, ''), 'Colombo'),
        \`experience_required\` = COALESCE(
          NULLIF(\`experience_required\`, ''),
          COALESCE(NULLIF(\`experience_level\`, ''), 'Not specified')
        ),
        \`application_deadline\` = COALESCE(
          \`application_deadline\`,
          DATE_ADD(CURDATE(), INTERVAL 30 DAY)
        ),
        \`responsibilities\` = CASE
          WHEN \`responsibilities\` IS NULL OR \`responsibilities\` = '' THEN JSON_ARRAY()
          WHEN JSON_VALID(\`responsibilities\`) THEN \`responsibilities\`
          ELSE JSON_ARRAY(\`responsibilities\`)
        END,
        \`requirements\` = CASE
          WHEN \`requirements\` IS NULL OR \`requirements\` = '' THEN JSON_ARRAY()
          WHEN JSON_VALID(\`requirements\`) THEN \`requirements\`
          ELSE JSON_ARRAY(\`requirements\`)
        END,
        \`benefits\` = COALESCE(\`benefits\`, JSON_ARRAY()),
        \`skills\` = COALESCE(\`skills\`, JSON_ARRAY()),
        \`technologies\` = COALESCE(\`technologies\`, JSON_ARRAY())
    `);

    await queryInterface.changeColumn('careers', 'department', {
      type: Sequelize.STRING(100),
      allowNull: false,
    });
    await queryInterface.changeColumn('careers', 'location', {
      type: Sequelize.STRING(150),
      allowNull: false,
    });
    await queryInterface.changeColumn('careers', 'experience_required', {
      type: Sequelize.STRING(100),
      allowNull: false,
    });
    await queryInterface.changeColumn('careers', 'application_deadline', {
      type: Sequelize.DATEONLY,
      allowNull: false,
    });

    // Convert responsibilities / requirements to JSON columns
    await queryInterface.sequelize.query(`
      ALTER TABLE \`careers\`
      MODIFY COLUMN \`responsibilities\` JSON NULL
    `);
    await queryInterface.sequelize.query(`
      ALTER TABLE \`careers\`
      MODIFY COLUMN \`requirements\` JSON NULL
    `);

    table = await queryInterface.describeTable('careers');
    if (table.is_active) {
      await queryInterface.removeColumn('careers', 'is_active');
    }
    if (table.salary_range) {
      await queryInterface.removeColumn('careers', 'salary_range');
    }

    const addIndexSafe = async (fields, name) => {
      try {
        await queryInterface.addIndex('careers', fields, { name });
      } catch {
        /* index may already exist */
      }
    };

    await addIndexSafe(['status'], 'careers_status_idx');
    await addIndexSafe(['employment_type'], 'careers_employment_type_idx');
    await addIndexSafe(['work_mode'], 'careers_work_mode_idx');
    await addIndexSafe(['location'], 'careers_location_idx');
    await addIndexSafe(['is_featured'], 'careers_is_featured_idx');
    await addIndexSafe(['display_order'], 'careers_display_order_idx');
    await addIndexSafe(
      ['application_deadline'],
      'careers_application_deadline_idx'
    );
  },

  async down(queryInterface, Sequelize) {
    // Best-effort rollback — restore a minimal legacy shape
    const table = await queryInterface.describeTable('careers');

    if (!table.is_active) {
      await queryInterface.addColumn('careers', 'is_active', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      });
      await queryInterface.sequelize.query(`
        UPDATE \`careers\`
        SET \`is_active\` = CASE WHEN \`status\` = 'published' THEN 1 ELSE 0 END
      `);
    }

    if (!table.salary_range) {
      await queryInterface.addColumn('careers', 'salary_range', {
        type: Sequelize.STRING(100),
        allowNull: true,
      });
    }

    if (table.job_title && !table.title) {
      await queryInterface.renameColumn('careers', 'job_title', 'title');
    }
    if (table.job_description && !table.description) {
      await queryInterface.renameColumn(
        'careers',
        'job_description',
        'description'
      );
    }
    if (table.display_order && !table.sort_order) {
      await queryInterface.renameColumn(
        'careers',
        'display_order',
        'sort_order'
      );
    }
  },
};
