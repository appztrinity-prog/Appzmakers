/**
 * Migration: align quotations with Quotation Request Management schema.
 */
export default {
  async up(queryInterface, Sequelize) {
    let table = await queryInterface.describeTable('quotations');

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('quotations');
      if (!current[name]) {
        await queryInterface.addColumn('quotations', name, definition);
      }
    };

    // company → company_name
    if (table.company && !table.company_name) {
      await queryInterface.renameColumn('quotations', 'company', 'company_name');
    } else {
      await addIfMissing('company_name', {
        type: Sequelize.STRING(150),
        allowNull: true,
      });
    }

    // description → project_description
    table = await queryInterface.describeTable('quotations');
    if (table.description && !table.project_description) {
      await queryInterface.renameColumn(
        'quotations',
        'description',
        'project_description'
      );
    } else {
      await addIfMissing('project_description', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    // srs_file_path → srs_document
    table = await queryInterface.describeTable('quotations');
    if (table.srs_file_path && !table.srs_document) {
      await queryInterface.renameColumn(
        'quotations',
        'srs_file_path',
        'srs_document'
      );
    } else {
      await addIfMissing('srs_document', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // notes → admin_notes
    table = await queryInterface.describeTable('quotations');
    if (table.notes && !table.admin_notes) {
      await queryInterface.renameColumn('quotations', 'notes', 'admin_notes');
    } else {
      await addIfMissing('admin_notes', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    // assigned_admin_id → assigned_to
    table = await queryInterface.describeTable('quotations');
    if (table.assigned_admin_id && !table.assigned_to) {
      await queryInterface.renameColumn(
        'quotations',
        'assigned_admin_id',
        'assigned_to'
      );
    } else {
      await addIfMissing('assigned_to', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // quoted_amount → estimated_cost
    table = await queryInterface.describeTable('quotations');
    if (table.quoted_amount && !table.estimated_cost) {
      await queryInterface.renameColumn(
        'quotations',
        'quoted_amount',
        'estimated_cost'
      );
    } else {
      await addIfMissing('estimated_cost', {
        type: Sequelize.DECIMAL(14, 2),
        allowNull: true,
      });
    }

    await addIfMissing('quotation_number', {
      type: Sequelize.STRING(30),
      allowNull: true,
    });
    await addIfMissing('whatsapp_number', {
      type: Sequelize.STRING(30),
      allowNull: true,
    });
    await addIfMissing('country', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('city', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('project_title', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
    await addIfMissing('project_category', {
      type: Sequelize.ENUM(
        'website',
        'web_application',
        'mobile_app',
        'desktop_application',
        'erp',
        'crm',
        'ai_solution',
        'cloud_solution',
        'ui_ux_design',
        'other'
      ),
      allowNull: true,
    });
    await addIfMissing('budget', {
      type: Sequelize.DECIMAL(14, 2),
      allowNull: true,
    });
    await addIfMissing('currency', {
      type: Sequelize.STRING(10),
      allowNull: false,
      defaultValue: 'LKR',
    });
    await addIfMissing('preferred_contact_method', {
      type: Sequelize.ENUM('email', 'phone', 'whatsapp'),
      allowNull: false,
      defaultValue: 'email',
    });
    await addIfMissing('additional_notes', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await addIfMissing('priority', {
      type: Sequelize.ENUM('low', 'medium', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'medium',
    });
    await addIfMissing('customer_reply', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await addIfMissing('follow_up_date', {
      type: Sequelize.DATEONLY,
      allowNull: true,
    });
    await addIfMissing('email_sent', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing('whatsapp_sent', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing('last_contact_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await addIfMissing('deleted_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    // Backfill from legacy columns
    await queryInterface.sequelize.query(`
      UPDATE \`quotations\`
      SET
        \`project_title\` = COALESCE(
          NULLIF(\`project_title\`, ''),
          NULLIF(\`project_type\`, ''),
          'Untitled Project'
        ),
        \`project_description\` = COALESCE(
          NULLIF(\`project_description\`, ''),
          'No description provided'
        ),
        \`phone\` = COALESCE(NULLIF(\`phone\`, ''), 'N/A'),
        \`budget\` = CASE
          WHEN \`budget\` IS NOT NULL THEN \`budget\`
          WHEN \`budget_range\` REGEXP '^[0-9]+(\\.[0-9]+)?$'
            THEN CAST(\`budget_range\` AS DECIMAL(14,2))
          ELSE NULL
        END
    `);

    // Map project_type string → project_category when possible
    await queryInterface.sequelize.query(`
      UPDATE \`quotations\`
      SET \`project_category\` = CASE
        WHEN LOWER(\`project_type\`) LIKE '%website%' THEN 'website'
        WHEN LOWER(\`project_type\`) LIKE '%web%' THEN 'web_application'
        WHEN LOWER(\`project_type\`) LIKE '%mobile%' THEN 'mobile_app'
        WHEN LOWER(\`project_type\`) LIKE '%desktop%' THEN 'desktop_application'
        WHEN LOWER(\`project_type\`) LIKE '%erp%' THEN 'erp'
        WHEN LOWER(\`project_type\`) LIKE '%crm%' THEN 'crm'
        WHEN LOWER(\`project_type\`) LIKE '%ai%' THEN 'ai_solution'
        WHEN LOWER(\`project_type\`) LIKE '%cloud%' THEN 'cloud_solution'
        WHEN LOWER(\`project_type\`) LIKE '%ui%' OR LOWER(\`project_type\`) LIKE '%ux%' THEN 'ui_ux_design'
        WHEN \`project_type\` IS NOT NULL AND \`project_type\` != '' THEN 'other'
        ELSE \`project_category\`
      END
      WHERE \`project_category\` IS NULL
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`quotations\`
      SET \`quotation_number\` = CONCAT(
        'QT-',
        YEAR(COALESCE(\`created_at\`, NOW())),
        '-',
        LPAD(\`id\`, 6, '0')
      )
      WHERE \`quotation_number\` IS NULL OR \`quotation_number\` = ''
    `);

    // Expand status enum
    await queryInterface.sequelize.query(`
      ALTER TABLE \`quotations\`
      MODIFY COLUMN \`status\`
      ENUM(
        'new',
        'in_progress',
        'contacted',
        'quoted',
        'closed',
        'rejected',
        'submitted',
        'under_review',
        'need_more_information',
        'quotation_prepared',
        'quotation_sent',
        'negotiation',
        'approved'
      )
      NOT NULL DEFAULT 'submitted'
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`quotations\`
      SET \`status\` = CASE \`status\`
        WHEN 'new' THEN 'submitted'
        WHEN 'in_progress' THEN 'under_review'
        WHEN 'contacted' THEN 'need_more_information'
        WHEN 'quoted' THEN 'quotation_sent'
        ELSE \`status\`
      END
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE \`quotations\`
      MODIFY COLUMN \`status\`
      ENUM(
        'submitted',
        'under_review',
        'need_more_information',
        'quotation_prepared',
        'quotation_sent',
        'negotiation',
        'approved',
        'rejected',
        'closed'
      )
      NOT NULL DEFAULT 'submitted'
    `);

    await queryInterface.changeColumn('quotations', 'quotation_number', {
      type: Sequelize.STRING(30),
      allowNull: false,
    });
    await queryInterface.changeColumn('quotations', 'phone', {
      type: Sequelize.STRING(30),
      allowNull: false,
    });
    await queryInterface.changeColumn('quotations', 'project_title', {
      type: Sequelize.STRING(255),
      allowNull: false,
    });
    await queryInterface.changeColumn('quotations', 'project_description', {
      type: Sequelize.TEXT,
      allowNull: false,
    });

    // Drop legacy columns if still present
    table = await queryInterface.describeTable('quotations');
    if (table.project_type) {
      await queryInterface.removeColumn('quotations', 'project_type');
    }
    if (table.budget_range) {
      await queryInterface.removeColumn('quotations', 'budget_range');
    }

    const addIndexSafe = async (fields, name, options = {}) => {
      try {
        await queryInterface.addIndex('quotations', fields, { name, ...options });
      } catch {
        /* may exist */
      }
    };

    await addIndexSafe(
      ['quotation_number'],
      'quotations_quotation_number_unique',
      { unique: true }
    );
    await addIndexSafe(['priority'], 'quotations_priority_idx');
    await addIndexSafe(['assigned_to'], 'quotations_assigned_to_idx');
    await addIndexSafe(['project_category'], 'quotations_project_category_idx');
    await addIndexSafe(['created_at'], 'quotations_created_at_idx');
  },

  async down() {
    // Best-effort; roll-forward deployments preferred
  },
};
