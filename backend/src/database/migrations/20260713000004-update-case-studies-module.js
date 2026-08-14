/**
 * Migration: align case_studies table with Case Studies Management module schema.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('case_studies');

    // Fill required text fields before tightening constraints
    await queryInterface.sequelize.query(`
      UPDATE \`case_studies\`
      SET \`client_name\` = COALESCE(NULLIF(\`client_name\`, ''), 'Client')
      WHERE \`client_name\` IS NULL OR \`client_name\` = ''
    `);
    await queryInterface.sequelize.query(`
      UPDATE \`case_studies\`
      SET \`industry\` = COALESCE(NULLIF(\`industry\`, ''), 'General')
      WHERE \`industry\` IS NULL OR \`industry\` = ''
    `);

    await queryInterface.changeColumn('case_studies', 'client_name', {
      type: Sequelize.STRING(150),
      allowNull: false,
    });
    await queryInterface.changeColumn('case_studies', 'industry', {
      type: Sequelize.STRING(100),
      allowNull: false,
    });

    // short_description (required)
    if (!table.short_description) {
      await queryInterface.addColumn('case_studies', 'short_description', {
        type: Sequelize.STRING(500),
        allowNull: false,
        defaultValue: '',
      });
      await queryInterface.sequelize.query(`
        UPDATE \`case_studies\`
        SET \`short_description\` = LEFT(COALESCE(NULLIF(\`challenge\`, ''), \`title\`), 500)
        WHERE \`short_description\` = '' OR \`short_description\` IS NULL
      `);
    }

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('case_studies');
      if (!current[name]) {
        await queryInterface.addColumn('case_studies', name, definition);
      }
    };

    await addIfMissing('client_logo', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('country', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('project_duration', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('project_type', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await addIfMissing('product_id', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'products', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await addIfMissing('implementation', {
      type: Sequelize.TEXT('long'),
      allowNull: true,
    });
    await addIfMissing('banner_image', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('project_features', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await addIfMissing('project_statistics', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await addIfMissing('testimonial', {
      type: Sequelize.TEXT,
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

    // Rename columns
    let current = await queryInterface.describeTable('case_studies');

    if (current.results && !current.result) {
      await queryInterface.renameColumn('case_studies', 'results', 'result');
    } else if (!current.result) {
      await queryInterface.addColumn('case_studies', 'result', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    current = await queryInterface.describeTable('case_studies');
    if (current.featured_image && !current.cover_image) {
      await queryInterface.renameColumn(
        'case_studies',
        'featured_image',
        'cover_image'
      );
    } else if (!current.cover_image) {
      await queryInterface.addColumn('case_studies', 'cover_image', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    current = await queryInterface.describeTable('case_studies');
    if (current.gallery && !current.gallery_images) {
      await queryInterface.renameColumn(
        'case_studies',
        'gallery',
        'gallery_images'
      );
    } else if (!current.gallery_images) {
      await queryInterface.addColumn('case_studies', 'gallery_images', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }

    current = await queryInterface.describeTable('case_studies');
    if (current.project_url && !current.client_website) {
      await queryInterface.renameColumn(
        'case_studies',
        'project_url',
        'client_website'
      );
    } else if (!current.client_website) {
      await queryInterface.addColumn('case_studies', 'client_website', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    current = await queryInterface.describeTable('case_studies');
    if (current.sort_order && !current.display_order) {
      await queryInterface.renameColumn(
        'case_studies',
        'sort_order',
        'display_order'
      );
    } else if (!current.display_order) {
      await queryInterface.addColumn('case_studies', 'display_order', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }

    current = await queryInterface.describeTable('case_studies');
    if (current.meta_title && !current.seo_title) {
      await queryInterface.renameColumn(
        'case_studies',
        'meta_title',
        'seo_title'
      );
    } else if (!current.seo_title) {
      await queryInterface.addColumn('case_studies', 'seo_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    current = await queryInterface.describeTable('case_studies');
    if (current.meta_description && !current.seo_description) {
      await queryInterface.renameColumn(
        'case_studies',
        'meta_description',
        'seo_description'
      );
    } else if (!current.seo_description) {
      await queryInterface.addColumn('case_studies', 'seo_description', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    current = await queryInterface.describeTable('case_studies');
    if (current.meta_keywords && !current.seo_keywords) {
      await queryInterface.renameColumn(
        'case_studies',
        'meta_keywords',
        'seo_keywords'
      );
    } else if (!current.seo_keywords) {
      await queryInterface.addColumn('case_studies', 'seo_keywords', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // Indexes
    try {
      await queryInterface.addIndex('case_studies', ['product_id'], {
        name: 'case_studies_product_id',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('case_studies', ['display_order'], {
        name: 'case_studies_display_order',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('case_studies', ['industry'], {
        name: 'case_studies_industry',
      });
    } catch {
      /* exists */
    }
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('case_studies');

    const removeIfPresent = async (name) => {
      const current = await queryInterface.describeTable('case_studies');
      if (current[name]) {
        await queryInterface.removeColumn('case_studies', name);
      }
    };

    await removeIfPresent('updated_by');
    await removeIfPresent('created_by');
    await removeIfPresent('canonical_url');
    await removeIfPresent('testimonial');
    await removeIfPresent('project_statistics');
    await removeIfPresent('project_features');
    await removeIfPresent('banner_image');
    await removeIfPresent('implementation');
    await removeIfPresent('product_id');
    await removeIfPresent('project_type');
    await removeIfPresent('project_duration');
    await removeIfPresent('country');
    await removeIfPresent('client_logo');
    await removeIfPresent('short_description');

    let current = await queryInterface.describeTable('case_studies');
    if (current.result && !current.results) {
      await queryInterface.renameColumn('case_studies', 'result', 'results');
    }
    current = await queryInterface.describeTable('case_studies');
    if (current.cover_image && !current.featured_image) {
      await queryInterface.renameColumn(
        'case_studies',
        'cover_image',
        'featured_image'
      );
    }
    current = await queryInterface.describeTable('case_studies');
    if (current.gallery_images && !current.gallery) {
      await queryInterface.renameColumn(
        'case_studies',
        'gallery_images',
        'gallery'
      );
    }
    current = await queryInterface.describeTable('case_studies');
    if (current.client_website && !current.project_url) {
      await queryInterface.renameColumn(
        'case_studies',
        'client_website',
        'project_url'
      );
    }
    current = await queryInterface.describeTable('case_studies');
    if (current.display_order && !current.sort_order) {
      await queryInterface.renameColumn(
        'case_studies',
        'display_order',
        'sort_order'
      );
    }
    current = await queryInterface.describeTable('case_studies');
    if (current.seo_title && !current.meta_title) {
      await queryInterface.renameColumn(
        'case_studies',
        'seo_title',
        'meta_title'
      );
    }
    current = await queryInterface.describeTable('case_studies');
    if (current.seo_description && !current.meta_description) {
      await queryInterface.renameColumn(
        'case_studies',
        'seo_description',
        'meta_description'
      );
    }
    current = await queryInterface.describeTable('case_studies');
    if (current.seo_keywords && !current.meta_keywords) {
      await queryInterface.renameColumn(
        'case_studies',
        'seo_keywords',
        'meta_keywords'
      );
    }

    await queryInterface.changeColumn('case_studies', 'client_name', {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await queryInterface.changeColumn('case_studies', 'industry', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
  },
};
