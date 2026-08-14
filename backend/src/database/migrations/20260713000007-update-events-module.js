/**
 * Migration: expand events schema + speakers, schedules, registrations.
 */
export default {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const names = tables.map((t) =>
      typeof t === 'string' ? t.toLowerCase() : String(t).toLowerCase()
    );

    // Expand status enum
    await queryInterface.sequelize.query(`
      ALTER TABLE \`events\`
      MODIFY COLUMN \`status\`
      ENUM('draft', 'published', 'archived', 'completed', 'cancelled')
      NOT NULL DEFAULT 'draft'
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`events\`
      SET \`description\` = COALESCE(NULLIF(\`description\`, ''), \`title\`)
      WHERE \`description\` IS NULL OR \`description\` = ''
    `);

    await queryInterface.changeColumn('events', 'description', {
      type: Sequelize.TEXT('long'),
      allowNull: false,
    });

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('events');
      if (!current[name]) {
        await queryInterface.addColumn('events', name, definition);
      }
    };

    let events = await queryInterface.describeTable('events');

    // featured_image → cover_image
    if (events.featured_image && !events.cover_image) {
      await queryInterface.renameColumn(
        'events',
        'featured_image',
        'cover_image'
      );
    } else if (!events.cover_image) {
      await addIfMissing('cover_image', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // venue → venue_name
    events = await queryInterface.describeTable('events');
    if (events.venue && !events.venue_name) {
      await queryInterface.renameColumn('events', 'venue', 'venue_name');
    } else if (!events.venue_name) {
      await addIfMissing('venue_name', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    // event_date → start_date
    events = await queryInterface.describeTable('events');
    if (events.event_date && !events.start_date) {
      await queryInterface.renameColumn('events', 'event_date', 'start_date');
    } else if (!events.start_date) {
      await addIfMissing('start_date', {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      });
    }

    // end_date required
    events = await queryInterface.describeTable('events');
    if (events.end_date) {
      await queryInterface.sequelize.query(`
        UPDATE \`events\`
        SET \`end_date\` = \`start_date\`
        WHERE \`end_date\` IS NULL
      `);
      await queryInterface.changeColumn('events', 'end_date', {
        type: Sequelize.DATE,
        allowNull: false,
      });
    } else {
      await addIfMissing('end_date', {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      });
    }

    // meta_* → seo_*
    events = await queryInterface.describeTable('events');
    if (events.meta_title && !events.seo_title) {
      await queryInterface.renameColumn('events', 'meta_title', 'seo_title');
    } else if (!events.seo_title) {
      await addIfMissing('seo_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }
    events = await queryInterface.describeTable('events');
    if (events.meta_description && !events.seo_description) {
      await queryInterface.renameColumn(
        'events',
        'meta_description',
        'seo_description'
      );
    } else if (!events.seo_description) {
      await addIfMissing('seo_description', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    await addIfMissing('short_description', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('banner_image', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('gallery_images', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await addIfMissing('event_type', {
      type: Sequelize.ENUM(
        'workshop',
        'seminar',
        'conference',
        'webinar',
        'training',
        'meetup',
        'launch',
        'other'
      ),
      allowNull: false,
      defaultValue: 'other',
    });
    await addIfMissing('mode', {
      type: Sequelize.ENUM('online', 'offline', 'hybrid'),
      allowNull: false,
      defaultValue: 'offline',
    });
    await addIfMissing('address', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('city', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('country', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('google_map_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('meeting_link', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('registration_deadline', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await addIfMissing('capacity', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 100,
    });
    await addIfMissing('available_seats', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 100,
    });
    await addIfMissing('price', {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: true,
      defaultValue: 0,
    });
    await addIfMissing('currency', {
      type: Sequelize.STRING(10),
      allowNull: false,
      defaultValue: 'INR',
    });
    await addIfMissing('organizer', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await addIfMissing('contact_email', {
      type: Sequelize.STRING(191),
      allowNull: true,
    });
    await addIfMissing('contact_phone', {
      type: Sequelize.STRING(30),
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

    // Backfill registration_deadline and seats
    await queryInterface.sequelize.query(`
      UPDATE \`events\`
      SET \`registration_deadline\` = COALESCE(\`registration_deadline\`, \`start_date\`)
      WHERE \`registration_deadline\` IS NULL
    `);
    await queryInterface.changeColumn('events', 'registration_deadline', {
      type: Sequelize.DATE,
      allowNull: false,
    });

    await queryInterface.sequelize.query(`
      UPDATE \`events\`
      SET \`available_seats\` = \`capacity\`
      WHERE \`available_seats\` IS NULL OR \`available_seats\` = 0
    `);

    // Drop legacy columns
    events = await queryInterface.describeTable('events');
    if (events.location) {
      // migrate location into city if city empty
      await queryInterface.sequelize.query(`
        UPDATE \`events\`
        SET \`city\` = COALESCE(NULLIF(\`city\`, ''), \`location\`)
        WHERE \`location\` IS NOT NULL
      `);
      await queryInterface.removeColumn('events', 'location');
    }
    events = await queryInterface.describeTable('events');
    if (events.registration_url) {
      await queryInterface.removeColumn('events', 'registration_url');
    }

    try {
      await queryInterface.addIndex('events', ['event_type'], {
        name: 'events_event_type',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('events', ['mode'], {
        name: 'events_mode',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('events', ['start_date'], {
        name: 'events_start_date',
      });
    } catch {
      /* exists */
    }

    // --- event_speakers ---
    if (!names.includes('event_speakers')) {
      await queryInterface.createTable('event_speakers', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        event_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'events', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        full_name: { type: Sequelize.STRING(150), allowNull: false },
        designation: { type: Sequelize.STRING(150), allowNull: true },
        company: { type: Sequelize.STRING(150), allowNull: true },
        bio: { type: Sequelize.TEXT, allowNull: true },
        photo: { type: Sequelize.STRING(500), allowNull: true },
        linkedin: { type: Sequelize.STRING(500), allowNull: true },
        display_order: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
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
      await queryInterface.addIndex('event_speakers', ['event_id']);
    }

    // --- event_schedules ---
    const tables2 = await queryInterface.showAllTables();
    const names2 = tables2.map((t) =>
      typeof t === 'string' ? t.toLowerCase() : String(t).toLowerCase()
    );
    if (!names2.includes('event_schedules')) {
      await queryInterface.createTable('event_schedules', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        event_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'events', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        title: { type: Sequelize.STRING(255), allowNull: false },
        description: { type: Sequelize.TEXT, allowNull: true },
        start_time: { type: Sequelize.DATE, allowNull: false },
        end_time: { type: Sequelize.DATE, allowNull: true },
        speaker_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: true,
          references: { model: 'event_speakers', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        display_order: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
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
      await queryInterface.addIndex('event_schedules', ['event_id']);
      await queryInterface.addIndex('event_schedules', ['speaker_id']);
    }

    // --- event_registrations ---
    const tables3 = await queryInterface.showAllTables();
    const names3 = tables3.map((t) =>
      typeof t === 'string' ? t.toLowerCase() : String(t).toLowerCase()
    );
    if (!names3.includes('event_registrations')) {
      await queryInterface.createTable('event_registrations', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        event_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'events', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        full_name: { type: Sequelize.STRING(150), allowNull: false },
        email: { type: Sequelize.STRING(191), allowNull: false },
        phone: { type: Sequelize.STRING(30), allowNull: true },
        company: { type: Sequelize.STRING(150), allowNull: true },
        designation: { type: Sequelize.STRING(150), allowNull: true },
        country: { type: Sequelize.STRING(100), allowNull: true },
        status: {
          type: Sequelize.ENUM('pending', 'confirmed', 'cancelled'),
          allowNull: false,
          defaultValue: 'confirmed',
        },
        registered_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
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
      await queryInterface.addIndex('event_registrations', ['event_id']);
      await queryInterface.addIndex('event_registrations', ['email']);
      await queryInterface.addIndex('event_registrations', ['status']);
      await queryInterface.addIndex(
        'event_registrations',
        ['event_id', 'email'],
        { unique: true, name: 'event_registration_email_unique' }
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('event_registrations');
    await queryInterface.dropTable('event_schedules');
    await queryInterface.dropTable('event_speakers');

    // Best-effort reverse of events columns omitted for brevity
    await queryInterface.sequelize.query(`
      ALTER TABLE \`events\`
      MODIFY COLUMN \`status\`
      ENUM('draft', 'published', 'archived')
      NOT NULL DEFAULT 'draft'
    `);
  },
};
