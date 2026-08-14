/**
 * Add Google Calendar sync tracking fields to consultations.
 */
export async function up(queryInterface, Sequelize) {
  const table = await queryInterface.describeTable('consultations');

  if (!table.google_calendar_event_link) {
    await queryInterface.addColumn('consultations', 'google_calendar_event_link', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
  }

  if (!table.calendar_sync_status) {
    await queryInterface.addColumn('consultations', 'calendar_sync_status', {
      type: Sequelize.ENUM('pending', 'synced', 'failed', 'skipped'),
      allowNull: false,
      defaultValue: 'pending',
    });
  }

  if (!table.calendar_sync_error) {
    await queryInterface.addColumn('consultations', 'calendar_sync_error', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  }

  // Backfill from existing flags
  if (table.calendar_created && table.google_calendar_event_id) {
    await queryInterface.sequelize.query(`
      UPDATE consultations
      SET calendar_sync_status = 'synced'
      WHERE calendar_created = 1
        AND google_calendar_event_id IS NOT NULL
        AND google_calendar_event_id != ''
    `);
  }
}

export async function down(queryInterface) {
  const table = await queryInterface.describeTable('consultations');

  if (table.calendar_sync_error) {
    await queryInterface.removeColumn('consultations', 'calendar_sync_error');
  }
  if (table.calendar_sync_status) {
    await queryInterface.removeColumn('consultations', 'calendar_sync_status');
    // MySQL may leave the ENUM type behind; ignore cleanup errors
    try {
      await queryInterface.sequelize.query(
        'DROP TYPE IF EXISTS enum_consultations_calendar_sync_status'
      );
    } catch {
      /* ignore */
    }
  }
  if (table.google_calendar_event_link) {
    await queryInterface.removeColumn('consultations', 'google_calendar_event_link');
  }
}
