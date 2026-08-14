/**
 * Migration: align contact_messages with Contact Enquiries Management schema.
 */
export default {
  async up(queryInterface, Sequelize) {
    let table = await queryInterface.describeTable('contact_messages');

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('contact_messages');
      if (!current[name]) {
        await queryInterface.addColumn('contact_messages', name, definition);
      }
    };

    await addIfMissing('enquiry_number', {
      type: Sequelize.STRING(30),
      allowNull: true,
    });
    await addIfMissing('company_name', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await addIfMissing('country', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('service_id', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'services', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await addIfMissing('attachment_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('preferred_contact_method', {
      type: Sequelize.ENUM('email', 'phone', 'whatsapp'),
      allowNull: false,
      defaultValue: 'email',
    });
    await addIfMissing('source', {
      type: Sequelize.ENUM(
        'website',
        'landing_page',
        'referral',
        'google',
        'social_media',
        'direct'
      ),
      allowNull: false,
      defaultValue: 'website',
    });
    await addIfMissing('priority', {
      type: Sequelize.ENUM('low', 'medium', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'medium',
    });
    await addIfMissing('assigned_to', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'admins', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await addIfMissing('admin_reply', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await addIfMissing('replied_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await addIfMissing('resolved_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await addIfMissing('ip_address', {
      type: Sequelize.STRING(45),
      allowNull: true,
    });
    await addIfMissing('user_agent', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('deleted_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.sequelize.query(`
      UPDATE \`contact_messages\`
      SET
        \`subject\` = COALESCE(NULLIF(\`subject\`, ''), 'General Enquiry'),
        \`phone\` = NULLIF(\`phone\`, '')
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`contact_messages\`
      SET \`enquiry_number\` = CONCAT(
        'ENQ-',
        YEAR(COALESCE(\`created_at\`, NOW())),
        '-',
        LPAD(\`id\`, 6, '0')
      )
      WHERE \`enquiry_number\` IS NULL OR \`enquiry_number\` = ''
    `);

    // Expand status enum
    await queryInterface.sequelize.query(`
      ALTER TABLE \`contact_messages\`
      MODIFY COLUMN \`status\`
      ENUM(
        'new',
        'in_progress',
        'contacted',
        'quoted',
        'closed',
        'rejected',
        'open',
        'waiting_for_customer',
        'resolved',
        'archived'
      )
      NOT NULL DEFAULT 'new'
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`contact_messages\`
      SET \`status\` = CASE \`status\`
        WHEN 'contacted' THEN 'open'
        WHEN 'quoted' THEN 'in_progress'
        WHEN 'rejected' THEN 'closed'
        ELSE \`status\`
      END
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE \`contact_messages\`
      MODIFY COLUMN \`status\`
      ENUM(
        'new',
        'open',
        'in_progress',
        'waiting_for_customer',
        'resolved',
        'closed',
        'archived'
      )
      NOT NULL DEFAULT 'new'
    `);

    await queryInterface.changeColumn('contact_messages', 'enquiry_number', {
      type: Sequelize.STRING(30),
      allowNull: false,
    });
    await queryInterface.changeColumn('contact_messages', 'subject', {
      type: Sequelize.STRING(255),
      allowNull: false,
    });
    await queryInterface.changeColumn('contact_messages', 'phone', {
      type: Sequelize.STRING(30),
      allowNull: true,
    });

    const addIndexSafe = async (fields, name, options = {}) => {
      try {
        await queryInterface.addIndex('contact_messages', fields, {
          name,
          ...options,
        });
      } catch {
        /* may exist */
      }
    };

    await addIndexSafe(
      ['enquiry_number'],
      'contact_messages_enquiry_number_unique',
      { unique: true }
    );
    await addIndexSafe(['priority'], 'contact_messages_priority_idx');
    await addIndexSafe(['assigned_to'], 'contact_messages_assigned_to_idx');
    await addIndexSafe(['source'], 'contact_messages_source_idx');
    await addIndexSafe(['created_at'], 'contact_messages_created_at_idx');
    await addIndexSafe(['service_id'], 'contact_messages_service_id_idx');
  },

  async down() {
    // Best-effort; schema contraction not required for roll-forward deployments
  },
};
