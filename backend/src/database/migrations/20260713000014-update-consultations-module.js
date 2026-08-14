/**
 * Migration: align consultations with Consultation Booking Management schema.
 */
export default {
  async up(queryInterface, Sequelize) {
    let table = await queryInterface.describeTable('consultations');

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('consultations');
      if (!current[name]) {
        await queryInterface.addColumn('consultations', name, definition);
      }
    };

    // company → company_name
    if (table.company && !table.company_name) {
      await queryInterface.renameColumn(
        'consultations',
        'company',
        'company_name'
      );
    } else {
      await addIfMissing('company_name', {
        type: Sequelize.STRING(150),
        allowNull: true,
      });
    }

    // message → project_description
    table = await queryInterface.describeTable('consultations');
    if (table.message && !table.project_description) {
      await queryInterface.renameColumn(
        'consultations',
        'message',
        'project_description'
      );
    } else {
      await addIfMissing('project_description', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    // notes → admin_remarks
    table = await queryInterface.describeTable('consultations');
    if (table.notes && !table.admin_remarks) {
      await queryInterface.renameColumn(
        'consultations',
        'notes',
        'admin_remarks'
      );
    } else {
      await addIfMissing('admin_remarks', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    await addIfMissing('booking_number', {
      type: Sequelize.STRING(30),
      allowNull: true,
    });
    await addIfMissing('country_id', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'countries', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await addIfMissing('manager_id', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'country_managers', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await addIfMissing('preferred_language', {
      type: Sequelize.STRING(50),
      allowNull: true,
    });
    await addIfMissing('consultation_type', {
      type: Sequelize.ENUM(
        'general_consultation',
        'software_development',
        'web_development',
        'mobile_application',
        'ui_ux_design',
        'cloud_services',
        'ai_solutions',
        'erp',
        'crm',
        'digital_transformation',
        'cyber_security',
        'other'
      ),
      allowNull: true,
    });
    await addIfMissing('project_type', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await addIfMissing('meeting_platform', {
      type: Sequelize.ENUM(
        'google_meet',
        'zoom',
        'microsoft_teams',
        'phone_call',
        'office_meeting'
      ),
      allowNull: false,
      defaultValue: 'google_meet',
    });
    await addIfMissing('preferred_time', {
      type: Sequelize.STRING(10),
      allowNull: true,
    });
    await addIfMissing('customer_timezone', {
      type: Sequelize.STRING(64),
      allowNull: false,
      defaultValue: 'UTC',
    });
    await addIfMissing('converted_utc_time', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await addIfMissing('meeting_duration', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 30,
    });
    await addIfMissing('currency', {
      type: Sequelize.STRING(10),
      allowNull: false,
      defaultValue: 'USD',
    });
    await addIfMissing('additional_notes', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await addIfMissing('meeting_link', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('google_calendar_event_id', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
    await addIfMissing('manager_remarks', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await addIfMissing('customer_confirmed', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing('email_sent', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing('manager_email_sent', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing('calendar_created', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing('whatsapp_prepared', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing('deleted_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    // Convert budget string → decimal column if needed
    table = await queryInterface.describeTable('consultations');
    if (table.budget && table.budget.type && String(table.budget.type).toLowerCase().includes('varchar')) {
      await queryInterface.sequelize.query(`
        ALTER TABLE \`consultations\`
        ADD COLUMN \`budget_decimal\` DECIMAL(14,2) NULL
      `);
      await queryInterface.sequelize.query(`
        UPDATE \`consultations\`
        SET \`budget_decimal\` = CASE
          WHEN \`budget\` REGEXP '^[0-9]+(\\.[0-9]+)?$' THEN CAST(\`budget\` AS DECIMAL(14,2))
          ELSE NULL
        END
      `);
      await queryInterface.removeColumn('consultations', 'budget');
      await queryInterface.renameColumn(
        'consultations',
        'budget_decimal',
        'budget'
      );
    } else {
      await addIfMissing('budget', {
        type: Sequelize.DECIMAL(14, 2),
        allowNull: true,
      });
    }

    // Backfill required fields
    await queryInterface.sequelize.query(`
      UPDATE \`consultations\`
      SET
        \`phone\` = COALESCE(NULLIF(\`phone\`, ''), 'N/A'),
        \`preferred_date\` = COALESCE(\`preferred_date\`, CURDATE()),
        \`preferred_time\` = COALESCE(NULLIF(\`preferred_time\`, ''), '10:00'),
        \`consultation_type\` = COALESCE(
          \`consultation_type\`,
          'general_consultation'
        ),
        \`project_type\` = COALESCE(
          NULLIF(\`project_type\`, ''),
          NULLIF(\`service_interest\`, '')
        )
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`consultations\`
      SET \`booking_number\` = CONCAT(
        'CONS-',
        YEAR(COALESCE(\`created_at\`, NOW())),
        '-',
        LPAD(\`id\`, 6, '0')
      )
      WHERE \`booking_number\` IS NULL OR \`booking_number\` = ''
    `);

    // Ensure at least one country exists for legacy FK backfill
    const [countries] = await queryInterface.sequelize.query(
      'SELECT id FROM `countries` LIMIT 1'
    );
    let fallbackCountryId = countries?.[0]?.id;
    if (!fallbackCountryId) {
      await queryInterface.bulkInsert('countries', [
        {
          country_name: 'Global',
          country_code: 'GL',
          iso_code: 'GLB',
          timezone: 'UTC',
          currency: 'USD',
          language: 'en',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
      const [created] = await queryInterface.sequelize.query(
        "SELECT id FROM `countries` WHERE country_code = 'GL' LIMIT 1"
      );
      fallbackCountryId = created?.[0]?.id;
    }

    await queryInterface.sequelize.query(`
      UPDATE \`consultations\`
      SET \`country_id\` = ${parseInt(fallbackCountryId, 10)}
      WHERE \`country_id\` IS NULL
    `);

    // Status enum expansion
    await queryInterface.sequelize.query(`
      ALTER TABLE \`consultations\`
      MODIFY COLUMN \`status\`
      ENUM(
        'new',
        'in_progress',
        'contacted',
        'quoted',
        'closed',
        'rejected',
        'pending',
        'assigned',
        'confirmed',
        'rescheduled',
        'completed',
        'cancelled',
        'no_show'
      )
      NOT NULL DEFAULT 'pending'
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`consultations\`
      SET \`status\` = CASE \`status\`
        WHEN 'new' THEN 'pending'
        WHEN 'in_progress' THEN 'assigned'
        WHEN 'contacted' THEN 'confirmed'
        WHEN 'quoted' THEN 'confirmed'
        WHEN 'closed' THEN 'completed'
        WHEN 'rejected' THEN 'cancelled'
        ELSE \`status\`
      END
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE \`consultations\`
      MODIFY COLUMN \`status\`
      ENUM(
        'pending',
        'assigned',
        'confirmed',
        'rescheduled',
        'completed',
        'cancelled',
        'no_show'
      )
      NOT NULL DEFAULT 'pending'
    `);

    await queryInterface.changeColumn('consultations', 'booking_number', {
      type: Sequelize.STRING(30),
      allowNull: false,
    });
    await queryInterface.changeColumn('consultations', 'country_id', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
    });
    await queryInterface.changeColumn('consultations', 'phone', {
      type: Sequelize.STRING(30),
      allowNull: false,
    });
    await queryInterface.changeColumn('consultations', 'preferred_date', {
      type: Sequelize.DATEONLY,
      allowNull: false,
    });
    await queryInterface.changeColumn('consultations', 'preferred_time', {
      type: Sequelize.STRING(10),
      allowNull: false,
    });
    await queryInterface.changeColumn('consultations', 'consultation_type', {
      type: Sequelize.ENUM(
        'general_consultation',
        'software_development',
        'web_development',
        'mobile_application',
        'ui_ux_design',
        'cloud_services',
        'ai_solutions',
        'erp',
        'crm',
        'digital_transformation',
        'cyber_security',
        'other'
      ),
      allowNull: false,
    });

    // Drop legacy columns
    table = await queryInterface.describeTable('consultations');
    if (table.service_id) {
      await queryInterface.removeColumn('consultations', 'service_id');
    }
    if (table.assigned_admin_id) {
      await queryInterface.removeColumn('consultations', 'assigned_admin_id');
    }
    if (table.service_interest) {
      await queryInterface.removeColumn('consultations', 'service_interest');
    }

    const addIndexSafe = async (fields, name, options = {}) => {
      try {
        await queryInterface.addIndex('consultations', fields, {
          name,
          ...options,
        });
      } catch {
        /* may exist */
      }
    };

    await addIndexSafe(
      ['booking_number'],
      'consultations_booking_number_unique',
      { unique: true }
    );
    await addIndexSafe(['country_id'], 'consultations_country_id_idx');
    await addIndexSafe(['manager_id'], 'consultations_manager_id_idx');
    await addIndexSafe(['preferred_date'], 'consultations_preferred_date_idx');
    await addIndexSafe(
      ['consultation_type'],
      'consultations_consultation_type_idx'
    );
    await addIndexSafe(['created_at'], 'consultations_created_at_idx');
  },

  async down() {
    // Best-effort; roll-forward preferred
  },
};
