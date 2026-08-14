/**
 * Migration: align testimonials with Testimonials Management module schema.
 */
export default {
  async up(queryInterface, Sequelize) {
    // Expand status enum
    await queryInterface.sequelize.query(`
      ALTER TABLE \`testimonials\`
      MODIFY COLUMN \`status\`
      ENUM('draft', 'published', 'archived', 'pending', 'approved', 'rejected')
      NOT NULL DEFAULT 'pending'
    `);

    await queryInterface.sequelize.query(`
      UPDATE \`testimonials\`
      SET \`status\` = 'published'
      WHERE \`status\` = 'draft'
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE \`testimonials\`
      MODIFY COLUMN \`status\`
      ENUM('pending', 'approved', 'published', 'rejected', 'archived')
      NOT NULL DEFAULT 'pending'
    `);

    let table = await queryInterface.describeTable('testimonials');

    // client_designation → designation
    if (table.client_designation && !table.designation) {
      await queryInterface.renameColumn(
        'testimonials',
        'client_designation',
        'designation'
      );
    } else if (!table.designation) {
      await queryInterface.addColumn('testimonials', 'designation', {
        type: Sequelize.STRING(150),
        allowNull: true,
      });
    }

    // client_company → company_name
    table = await queryInterface.describeTable('testimonials');
    if (table.client_company && !table.company_name) {
      await queryInterface.renameColumn(
        'testimonials',
        'client_company',
        'company_name'
      );
    } else if (!table.company_name) {
      await queryInterface.addColumn('testimonials', 'company_name', {
        type: Sequelize.STRING(150),
        allowNull: false,
        defaultValue: 'Client Company',
      });
    }

    await queryInterface.sequelize.query(`
      UPDATE \`testimonials\`
      SET \`company_name\` = COALESCE(NULLIF(\`company_name\`, ''), 'Client Company')
      WHERE \`company_name\` IS NULL OR \`company_name\` = ''
    `);

    await queryInterface.changeColumn('testimonials', 'company_name', {
      type: Sequelize.STRING(150),
      allowNull: false,
    });

    // content → testimonial
    table = await queryInterface.describeTable('testimonials');
    if (table.content && !table.testimonial) {
      await queryInterface.renameColumn(
        'testimonials',
        'content',
        'testimonial'
      );
    } else if (!table.testimonial) {
      await queryInterface.addColumn('testimonials', 'testimonial', {
        type: Sequelize.TEXT,
        allowNull: false,
        defaultValue: '',
      });
    }

    // avatar → client_photo
    table = await queryInterface.describeTable('testimonials');
    if (table.avatar && !table.client_photo) {
      await queryInterface.renameColumn(
        'testimonials',
        'avatar',
        'client_photo'
      );
    } else if (!table.client_photo) {
      await queryInterface.addColumn('testimonials', 'client_photo', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // sort_order → display_order
    table = await queryInterface.describeTable('testimonials');
    if (table.sort_order && !table.display_order) {
      await queryInterface.renameColumn(
        'testimonials',
        'sort_order',
        'display_order'
      );
    } else if (!table.display_order) {
      await queryInterface.addColumn('testimonials', 'display_order', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('testimonials');
      if (!current[name]) {
        await queryInterface.addColumn('testimonials', name, definition);
      }
    };

    await addIfMissing('company_logo', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('email', {
      type: Sequelize.STRING(191),
      allowNull: true,
    });
    await addIfMissing('phone', {
      type: Sequelize.STRING(30),
      allowNull: true,
    });
    await addIfMissing('country', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('project_name', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
    await addIfMissing('title', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
    await addIfMissing('video_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('linkedin_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('website_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('is_verified', {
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
    await addIfMissing('approved_by', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'admins', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await addIfMissing('approved_at', {
      type: Sequelize.DATE,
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
    await addIfMissing('deleted_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    // rating required
    await queryInterface.sequelize.query(`
      UPDATE \`testimonials\`
      SET \`rating\` = 5
      WHERE \`rating\` IS NULL OR \`rating\` < 1 OR \`rating\` > 5
    `);
    await queryInterface.changeColumn('testimonials', 'rating', {
      type: Sequelize.TINYINT.UNSIGNED,
      allowNull: false,
      defaultValue: 5,
    });

    try {
      await queryInterface.addIndex('testimonials', ['status'], {
        name: 'testimonials_status',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('testimonials', ['is_verified'], {
        name: 'testimonials_is_verified',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('testimonials', ['rating'], {
        name: 'testimonials_rating',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('testimonials', ['display_order'], {
        name: 'testimonials_display_order',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('testimonials', ['country'], {
        name: 'testimonials_country',
      });
    } catch {
      /* exists */
    }
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('testimonials');

    const removeIfPresent = async (name) => {
      const current = await queryInterface.describeTable('testimonials');
      if (current[name]) {
        await queryInterface.removeColumn('testimonials', name);
      }
    };

    await removeIfPresent('updated_by');
    await removeIfPresent('created_by');
    await removeIfPresent('approved_at');
    await removeIfPresent('approved_by');
    await removeIfPresent('seo_keywords');
    await removeIfPresent('seo_description');
    await removeIfPresent('seo_title');
    await removeIfPresent('is_verified');
    await removeIfPresent('website_url');
    await removeIfPresent('linkedin_url');
    await removeIfPresent('video_url');
    await removeIfPresent('title');
    await removeIfPresent('project_name');
    await removeIfPresent('country');
    await removeIfPresent('phone');
    await removeIfPresent('email');
    await removeIfPresent('company_logo');
    await removeIfPresent('deleted_at');

    let current = await queryInterface.describeTable('testimonials');
    if (current.designation && !current.client_designation) {
      await queryInterface.renameColumn(
        'testimonials',
        'designation',
        'client_designation'
      );
    }
    current = await queryInterface.describeTable('testimonials');
    if (current.company_name && !current.client_company) {
      await queryInterface.renameColumn(
        'testimonials',
        'company_name',
        'client_company'
      );
    }
    current = await queryInterface.describeTable('testimonials');
    if (current.testimonial && !current.content) {
      await queryInterface.renameColumn(
        'testimonials',
        'testimonial',
        'content'
      );
    }
    current = await queryInterface.describeTable('testimonials');
    if (current.client_photo && !current.avatar) {
      await queryInterface.renameColumn(
        'testimonials',
        'client_photo',
        'avatar'
      );
    }
    current = await queryInterface.describeTable('testimonials');
    if (current.display_order && !current.sort_order) {
      await queryInterface.renameColumn(
        'testimonials',
        'display_order',
        'sort_order'
      );
    }

    await queryInterface.sequelize.query(`
      ALTER TABLE \`testimonials\`
      MODIFY COLUMN \`status\`
      ENUM('draft', 'published', 'archived', 'pending', 'approved', 'rejected')
      NOT NULL DEFAULT 'published'
    `);
    await queryInterface.sequelize.query(`
      UPDATE \`testimonials\`
      SET \`status\` = 'published'
      WHERE \`status\` IN ('pending', 'approved', 'rejected')
    `);
    await queryInterface.sequelize.query(`
      ALTER TABLE \`testimonials\`
      MODIFY COLUMN \`status\`
      ENUM('draft', 'published', 'archived')
      NOT NULL DEFAULT 'published'
    `);
  },
};
