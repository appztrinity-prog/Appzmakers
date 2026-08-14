/**
 * Migration: expand job_applications for Job Applications Management module.
 */
export default {
  async up(queryInterface, Sequelize) {
    let table = await queryInterface.describeTable('job_applications');

    // career_id → vacancy_id
    if (table.career_id && !table.vacancy_id) {
      await queryInterface.renameColumn(
        'job_applications',
        'career_id',
        'vacancy_id'
      );
    }

    // resume_path → resume_url
    table = await queryInterface.describeTable('job_applications');
    if (table.resume_path && !table.resume_url) {
      await queryInterface.renameColumn(
        'job_applications',
        'resume_path',
        'resume_url'
      );
    }

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('job_applications');
      if (!current[name]) {
        await queryInterface.addColumn('job_applications', name, definition);
      }
    };

    await addIfMissing('application_number', {
      type: Sequelize.STRING(30),
      allowNull: true,
    });
    await addIfMissing('first_name', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('last_name', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('date_of_birth', {
      type: Sequelize.DATEONLY,
      allowNull: true,
    });
    await addIfMissing('gender', {
      type: Sequelize.ENUM(
        'male',
        'female',
        'other',
        'prefer_not_to_say'
      ),
      allowNull: true,
    });
    await addIfMissing('nationality', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('current_location', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await addIfMissing('address', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await addIfMissing('highest_qualification', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await addIfMissing('university', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
    await addIfMissing('experience_years', {
      type: Sequelize.DECIMAL(4, 1),
      allowNull: true,
    });
    await addIfMissing('current_company', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await addIfMissing('current_designation', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await addIfMissing('expected_salary', {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: true,
    });
    await addIfMissing('currency', {
      type: Sequelize.STRING(10),
      allowNull: false,
      defaultValue: 'LKR',
    });
    await addIfMissing('notice_period', {
      type: Sequelize.STRING(50),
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
    await addIfMissing('languages', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await addIfMissing('github_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('website_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('interview_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await addIfMissing('interview_mode', {
      type: Sequelize.ENUM('online', 'on_site', 'phone', 'hybrid'),
      allowNull: true,
    });
    await addIfMissing('meeting_link', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('interview_location', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
    await addIfMissing('interviewer', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await addIfMissing('interviewer_notes', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await addIfMissing('admin_remarks', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await addIfMissing('rejection_reason', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await addIfMissing('applied_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await addIfMissing('reviewed_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await addIfMissing('deleted_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    // Split legacy full_name
    table = await queryInterface.describeTable('job_applications');
    if (table.full_name) {
      await queryInterface.sequelize.query(`
        UPDATE \`job_applications\`
        SET
          \`first_name\` = COALESCE(
            NULLIF(\`first_name\`, ''),
            TRIM(SUBSTRING_INDEX(\`full_name\`, ' ', 1))
          ),
          \`last_name\` = COALESCE(
            NULLIF(\`last_name\`, ''),
            TRIM(
              CASE
                WHEN LOCATE(' ', \`full_name\`) > 0
                THEN SUBSTRING(\`full_name\`, LOCATE(' ', \`full_name\`) + 1)
                ELSE 'Applicant'
              END
            )
          )
        WHERE \`full_name\` IS NOT NULL
      `);
    }

    await queryInterface.sequelize.query(`
      UPDATE \`job_applications\`
      SET
        \`first_name\` = COALESCE(NULLIF(\`first_name\`, ''), 'Applicant'),
        \`last_name\` = COALESCE(NULLIF(\`last_name\`, ''), 'Unknown'),
        \`phone\` = COALESCE(NULLIF(\`phone\`, ''), 'N/A'),
        \`applied_at\` = COALESCE(\`applied_at\`, \`created_at\`),
        \`skills\` = COALESCE(\`skills\`, JSON_ARRAY()),
        \`technologies\` = COALESCE(\`technologies\`, JSON_ARRAY()),
        \`languages\` = COALESCE(\`languages\`, JSON_ARRAY()),
        \`admin_remarks\` = COALESCE(\`admin_remarks\`, \`notes\`)
    `);

    // Generate application numbers for existing rows
    await queryInterface.sequelize.query(`
      UPDATE \`job_applications\`
      SET \`application_number\` = CONCAT(
        'APP-',
        YEAR(COALESCE(\`applied_at\`, \`created_at\`, NOW())),
        '-',
        LPAD(\`id\`, 6, '0')
      )
      WHERE \`application_number\` IS NULL OR \`application_number\` = ''
    `);

    // Expand status enum with transitional legacy values
    await queryInterface.sequelize.query(`
      ALTER TABLE \`job_applications\`
      MODIFY COLUMN \`status\`
      ENUM(
        'new',
        'reviewing',
        'shortlisted',
        'interviewed',
        'hired',
        'rejected',
        'applied',
        'under_review',
        'interview_scheduled',
        'interview_completed',
        'technical_round',
        'hr_round',
        'selected',
        'offer_sent',
        'withdrawn'
      )
      NOT NULL DEFAULT 'applied'
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`job_applications\`
      SET \`status\` = CASE \`status\`
        WHEN 'new' THEN 'applied'
        WHEN 'reviewing' THEN 'under_review'
        WHEN 'interviewed' THEN 'interview_completed'
        ELSE \`status\`
      END
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE \`job_applications\`
      MODIFY COLUMN \`status\`
      ENUM(
        'applied',
        'under_review',
        'shortlisted',
        'interview_scheduled',
        'interview_completed',
        'technical_round',
        'hr_round',
        'selected',
        'offer_sent',
        'hired',
        'rejected',
        'withdrawn'
      )
      NOT NULL DEFAULT 'applied'
    `);

    await queryInterface.changeColumn('job_applications', 'application_number', {
      type: Sequelize.STRING(30),
      allowNull: false,
    });
    await queryInterface.changeColumn('job_applications', 'first_name', {
      type: Sequelize.STRING(100),
      allowNull: false,
    });
    await queryInterface.changeColumn('job_applications', 'last_name', {
      type: Sequelize.STRING(100),
      allowNull: false,
    });
    await queryInterface.changeColumn('job_applications', 'phone', {
      type: Sequelize.STRING(30),
      allowNull: false,
    });
    await queryInterface.changeColumn('job_applications', 'applied_at', {
      type: Sequelize.DATE,
      allowNull: false,
    });

    table = await queryInterface.describeTable('job_applications');
    if (table.full_name) {
      await queryInterface.removeColumn('job_applications', 'full_name');
    }
    if (table.notes) {
      await queryInterface.removeColumn('job_applications', 'notes');
    }

    const addIndexSafe = async (fields, name, options = {}) => {
      try {
        await queryInterface.addIndex('job_applications', fields, {
          name,
          ...options,
        });
      } catch {
        /* may exist */
      }
    };

    await addIndexSafe(
      ['application_number'],
      'job_applications_application_number_unique',
      { unique: true }
    );
    await addIndexSafe(['applied_at'], 'job_applications_applied_at_idx');
    await addIndexSafe(
      ['vacancy_id', 'email'],
      'job_applications_vacancy_email_idx'
    );
    await addIndexSafe(['vacancy_id'], 'job_applications_vacancy_id_idx');
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('job_applications');
    if (!table.career_id && table.vacancy_id) {
      await queryInterface.renameColumn(
        'job_applications',
        'vacancy_id',
        'career_id'
      );
    }
    if (!table.resume_path && table.resume_url) {
      await queryInterface.renameColumn(
        'job_applications',
        'resume_url',
        'resume_path'
      );
    }
  },
};
