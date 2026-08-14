/**
 * Migration: teams, team_member_case_studies, and team_members schema update.
 */
export default {
  async up(queryInterface, Sequelize) {
    // --- teams ---
    const tables = await queryInterface.showAllTables();
    const normalized = tables.map((t) =>
      typeof t === 'string' ? t.toLowerCase() : String(t).toLowerCase()
    );

    if (!normalized.includes('teams')) {
      await queryInterface.createTable('teams', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: { type: Sequelize.STRING(150), allowNull: false },
        slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
        description: { type: Sequelize.TEXT, allowNull: true },
        display_order: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
        },
        status: {
          type: Sequelize.ENUM('active', 'inactive'),
          allowNull: false,
          defaultValue: 'active',
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal(
            'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
          ),
        },
        deleted_at: { type: Sequelize.DATE, allowNull: true },
      });

      await queryInterface.addIndex('teams', ['status']);
      await queryInterface.addIndex('teams', ['display_order']);
    }

    // Seed default departments if empty
    const [teamCountRows] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS cnt FROM `teams`'
    );
    const teamCount = Number(teamCountRows?.[0]?.cnt || 0);
    if (teamCount === 0) {
      const defaults = [
        'Management',
        'Development',
        'UI/UX',
        'QA',
        'Marketing',
        'Mentorship',
        'HR',
        'Sales',
        'Support',
      ];
      let order = 0;
      for (const name of defaults) {
        const slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        await queryInterface.bulkInsert('teams', [
          {
            name,
            slug,
            description: `${name} department`,
            display_order: order++,
            status: 'active',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ]);
      }
    }

    // --- update team_members ---
    const members = await queryInterface.describeTable('team_members');

    if (!members.team_id) {
      await queryInterface.addColumn('team_members', 'team_id', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'teams', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      // Map legacy department string → team_id
      await queryInterface.sequelize.query(`
        UPDATE \`team_members\` tm
        LEFT JOIN \`teams\` t
          ON LOWER(t.name) = LOWER(COALESCE(tm.department, ''))
          OR t.slug = LOWER(REPLACE(COALESCE(tm.department, ''), ' ', '-'))
        SET tm.team_id = t.id
        WHERE tm.team_id IS NULL
      `);

      // Fallback: assign unmatched members to Development (or first team)
      await queryInterface.sequelize.query(`
        UPDATE \`team_members\`
        SET \`team_id\` = (
          SELECT id FROM \`teams\` WHERE slug = 'development' LIMIT 1
        )
        WHERE \`team_id\` IS NULL
      `);
      await queryInterface.sequelize.query(`
        UPDATE \`team_members\`
        SET \`team_id\` = (SELECT id FROM \`teams\` ORDER BY id ASC LIMIT 1)
        WHERE \`team_id\` IS NULL
      `);

      await queryInterface.changeColumn('team_members', 'team_id', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'teams', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });
    }

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('team_members');
      if (!current[name]) {
        await queryInterface.addColumn('team_members', name, definition);
      }
    };

    await addIfMissing('cover_image', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('portfolio', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('experience_years', {
      type: Sequelize.DECIMAL(4, 1),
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
    await addIfMissing('achievements', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await addIfMissing('is_featured', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    let current = await queryInterface.describeTable('team_members');
    if (current.sort_order && !current.display_order) {
      await queryInterface.renameColumn(
        'team_members',
        'sort_order',
        'display_order'
      );
    } else if (!current.display_order) {
      await queryInterface.addColumn('team_members', 'display_order', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }

    current = await queryInterface.describeTable('team_members');
    if (!current.status) {
      await queryInterface.addColumn('team_members', 'status', {
        type: Sequelize.ENUM('active', 'inactive'),
        allowNull: false,
        defaultValue: 'active',
      });

      if (current.is_active) {
        await queryInterface.sequelize.query(`
          UPDATE \`team_members\`
          SET \`status\` = CASE WHEN \`is_active\` = 1 THEN 'active' ELSE 'inactive' END
        `);
      }
    }

    current = await queryInterface.describeTable('team_members');
    if (current.is_active) {
      await queryInterface.removeColumn('team_members', 'is_active');
    }
    if (current.department) {
      await queryInterface.removeColumn('team_members', 'department');
    }
    if (current.twitter) {
      await queryInterface.removeColumn('team_members', 'twitter');
    }

    // Expand phone length if needed
    await queryInterface.changeColumn('team_members', 'phone', {
      type: Sequelize.STRING(30),
      allowNull: true,
    });

    try {
      await queryInterface.addIndex('team_members', ['team_id'], {
        name: 'team_members_team_id',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('team_members', ['status'], {
        name: 'team_members_status',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('team_members', ['is_featured'], {
        name: 'team_members_is_featured',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('team_members', ['display_order'], {
        name: 'team_members_display_order',
      });
    } catch {
      /* exists */
    }

    // --- junction table ---
    const tablesAfter = await queryInterface.showAllTables();
    const namesAfter = tablesAfter.map((t) =>
      typeof t === 'string' ? t.toLowerCase() : String(t).toLowerCase()
    );

    if (!namesAfter.includes('team_member_case_studies')) {
      await queryInterface.createTable('team_member_case_studies', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        team_member_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'team_members', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        case_study_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'case_studies', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
      });

      await queryInterface.addIndex(
        'team_member_case_studies',
        ['team_member_id', 'case_study_id'],
        {
          unique: true,
          name: 'team_member_case_study_unique',
        }
      );
      await queryInterface.addIndex('team_member_case_studies', [
        'team_member_id',
      ]);
      await queryInterface.addIndex('team_member_case_studies', [
        'case_study_id',
      ]);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('team_member_case_studies');

    const members = await queryInterface.describeTable('team_members');

    if (!members.department) {
      await queryInterface.addColumn('team_members', 'department', {
        type: Sequelize.STRING(100),
        allowNull: true,
      });
    }
    if (!members.twitter) {
      await queryInterface.addColumn('team_members', 'twitter', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
    if (!members.is_active) {
      await queryInterface.addColumn('team_members', 'is_active', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      });
    }

    const removeIfPresent = async (name) => {
      const current = await queryInterface.describeTable('team_members');
      if (current[name]) {
        await queryInterface.removeColumn('team_members', name);
      }
    };

    await removeIfPresent('status');
    await removeIfPresent('is_featured');
    await removeIfPresent('achievements');
    await removeIfPresent('technologies');
    await removeIfPresent('skills');
    await removeIfPresent('experience_years');
    await removeIfPresent('portfolio');
    await removeIfPresent('cover_image');
    await removeIfPresent('team_id');

    const current = await queryInterface.describeTable('team_members');
    if (current.display_order && !current.sort_order) {
      await queryInterface.renameColumn(
        'team_members',
        'display_order',
        'sort_order'
      );
    }

    await queryInterface.dropTable('teams');
  },
};
