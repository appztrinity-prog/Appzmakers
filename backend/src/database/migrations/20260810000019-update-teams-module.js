/**
 * Extend teams with logo, lead, and junctions for case studies + services.
 */
export async function up(queryInterface, Sequelize) {
  const table = await queryInterface.describeTable('teams');

  if (!table.logo) {
    await queryInterface.addColumn('teams', 'logo', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
  }

  if (!table.lead_name) {
    await queryInterface.addColumn('teams', 'lead_name', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
  }

  if (!table.lead_position) {
    await queryInterface.addColumn('teams', 'lead_position', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
  }

  const tables = await queryInterface.showAllTables();
  const normalized = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t).toLowerCase());

  if (!normalized.includes('team_case_studies')) {
    await queryInterface.createTable('team_case_studies', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      team_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'teams', key: 'id' },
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

    await queryInterface.addIndex('team_case_studies', ['team_id', 'case_study_id'], {
      unique: true,
      name: 'team_case_study_unique',
    });
    await queryInterface.addIndex('team_case_studies', ['team_id']);
    await queryInterface.addIndex('team_case_studies', ['case_study_id']);
  }

  if (!normalized.includes('team_services')) {
    await queryInterface.createTable('team_services', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      team_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'teams', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      service_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'services', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
    });

    await queryInterface.addIndex('team_services', ['team_id', 'service_id'], {
      unique: true,
      name: 'team_service_unique',
    });
    await queryInterface.addIndex('team_services', ['team_id']);
    await queryInterface.addIndex('team_services', ['service_id']);
  }
}

export async function down(queryInterface) {
  const tables = await queryInterface.showAllTables();
  const normalized = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t).toLowerCase());

  if (normalized.includes('team_services')) {
    await queryInterface.dropTable('team_services');
  }
  if (normalized.includes('team_case_studies')) {
    await queryInterface.dropTable('team_case_studies');
  }

  const table = await queryInterface.describeTable('teams');
  if (table.lead_position) await queryInterface.removeColumn('teams', 'lead_position');
  if (table.lead_name) await queryInterface.removeColumn('teams', 'lead_name');
  if (table.logo) await queryInterface.removeColumn('teams', 'logo');
}
