/**
 * Migration: blog categories update, blog_tags, blog_tag_maps, blogs schema upgrade.
 */
export default {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const names = tables.map((t) =>
      typeof t === 'string' ? t.toLowerCase() : String(t).toLowerCase()
    );

    // --- blog_categories ---
    let cats = await queryInterface.describeTable('blog_categories');

    if (!cats.display_order) {
      await queryInterface.addColumn('blog_categories', 'display_order', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }

    cats = await queryInterface.describeTable('blog_categories');
    if (!cats.status) {
      await queryInterface.addColumn('blog_categories', 'status', {
        type: Sequelize.ENUM('active', 'inactive'),
        allowNull: false,
        defaultValue: 'active',
      });
      if (cats.is_active) {
        await queryInterface.sequelize.query(`
          UPDATE \`blog_categories\`
          SET \`status\` = CASE WHEN \`is_active\` = 1 THEN 'active' ELSE 'inactive' END
        `);
      }
    }

    cats = await queryInterface.describeTable('blog_categories');
    if (cats.is_active) {
      await queryInterface.removeColumn('blog_categories', 'is_active');
    }
    if (!cats.deleted_at) {
      await queryInterface.addColumn('blog_categories', 'deleted_at', {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }

    try {
      await queryInterface.addIndex('blog_categories', ['status'], {
        name: 'blog_categories_status',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('blog_categories', ['display_order'], {
        name: 'blog_categories_display_order',
      });
    } catch {
      /* exists */
    }

    // Seed default categories
    const [catCountRows] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS cnt FROM `blog_categories` WHERE `deleted_at` IS NULL'
    );
    if (Number(catCountRows?.[0]?.cnt || 0) === 0) {
      const defaults = [
        'Company News',
        'Technical Articles',
        'Industry Insights',
        'AI Articles',
        'Cloud Articles',
        'Development Tutorials',
        'Events Announcements',
        'Business Updates',
      ];
      let order = 0;
      for (const name of defaults) {
        const slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        await queryInterface.bulkInsert('blog_categories', [
          {
            name,
            slug,
            description: `${name} blog category`,
            display_order: order++,
            status: 'active',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ]);
      }
    }

    // --- blog_tags ---
    if (!names.includes('blog_tags')) {
      await queryInterface.createTable('blog_tags', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: { type: Sequelize.STRING(100), allowNull: false },
        slug: { type: Sequelize.STRING(191), allowNull: false, unique: true },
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
    }

    // --- blog_tag_maps ---
    const tables2 = await queryInterface.showAllTables();
    const names2 = tables2.map((t) =>
      typeof t === 'string' ? t.toLowerCase() : String(t).toLowerCase()
    );
    if (!names2.includes('blog_tag_maps')) {
      await queryInterface.createTable('blog_tag_maps', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        blog_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'blogs', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        tag_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'blog_tags', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
      });
      await queryInterface.addIndex(
        'blog_tag_maps',
        ['blog_id', 'tag_id'],
        { unique: true, name: 'blog_tag_map_unique' }
      );
      await queryInterface.addIndex('blog_tag_maps', ['blog_id']);
      await queryInterface.addIndex('blog_tag_maps', ['tag_id']);
    }

    // --- blogs schema ---
    await queryInterface.sequelize.query(`
      UPDATE \`blogs\`
      SET \`content\` = COALESCE(NULLIF(\`content\`, ''), \`title\`)
      WHERE \`content\` IS NULL OR \`content\` = ''
    `);

    await queryInterface.changeColumn('blogs', 'content', {
      type: Sequelize.TEXT('long'),
      allowNull: false,
    });

    // Expand status enum
    await queryInterface.sequelize.query(`
      ALTER TABLE \`blogs\`
      MODIFY COLUMN \`status\`
      ENUM('draft', 'published', 'archived', 'scheduled')
      NOT NULL DEFAULT 'draft'
    `);

    let blogs = await queryInterface.describeTable('blogs');

    // featured_image → cover_image
    if (blogs.featured_image && !blogs.cover_image) {
      await queryInterface.renameColumn('blogs', 'featured_image', 'cover_image');
    } else if (!blogs.cover_image) {
      await queryInterface.addColumn('blogs', 'cover_image', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    const addIfMissing = async (name, definition) => {
      const current = await queryInterface.describeTable('blogs');
      if (!current[name]) {
        await queryInterface.addColumn('blogs', name, definition);
      }
    };

    await addIfMissing('banner_image', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });
    await addIfMissing('gallery_images', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await addIfMissing('reading_time', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 1,
    });
    await addIfMissing('is_featured', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing('allow_comments', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    });
    await addIfMissing('display_order', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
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

    blogs = await queryInterface.describeTable('blogs');
    if (blogs.views && !blogs.view_count) {
      await queryInterface.renameColumn('blogs', 'views', 'view_count');
    } else if (!blogs.view_count) {
      await queryInterface.addColumn('blogs', 'view_count', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }

    blogs = await queryInterface.describeTable('blogs');
    if (blogs.meta_title && !blogs.seo_title) {
      await queryInterface.renameColumn('blogs', 'meta_title', 'seo_title');
    } else if (!blogs.seo_title) {
      await queryInterface.addColumn('blogs', 'seo_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }
    blogs = await queryInterface.describeTable('blogs');
    if (blogs.meta_description && !blogs.seo_description) {
      await queryInterface.renameColumn(
        'blogs',
        'meta_description',
        'seo_description'
      );
    } else if (!blogs.seo_description) {
      await queryInterface.addColumn('blogs', 'seo_description', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
    blogs = await queryInterface.describeTable('blogs');
    if (blogs.meta_keywords && !blogs.seo_keywords) {
      await queryInterface.renameColumn('blogs', 'meta_keywords', 'seo_keywords');
    } else if (!blogs.seo_keywords) {
      await queryInterface.addColumn('blogs', 'seo_keywords', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // Migrate legacy JSON tags → blog_tags + maps, then drop tags column
    blogs = await queryInterface.describeTable('blogs');
    if (blogs.tags) {
      const [rows] = await queryInterface.sequelize.query(
        'SELECT `id`, `tags` FROM `blogs` WHERE `tags` IS NOT NULL'
      );
      for (const row of rows) {
        let tagList = row.tags;
        if (typeof tagList === 'string') {
          try {
            tagList = JSON.parse(tagList);
          } catch {
            tagList = [];
          }
        }
        if (!Array.isArray(tagList)) continue;
        for (const raw of tagList) {
          const name = String(raw || '').trim();
          if (!name) continue;
          const slug = name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
          const [existing] = await queryInterface.sequelize.query(
            'SELECT `id` FROM `blog_tags` WHERE `slug` = ? LIMIT 1',
            { replacements: [slug] }
          );
          let tagId = existing?.[0]?.id;
          if (!tagId) {
            await queryInterface.bulkInsert('blog_tags', [
              {
                name,
                slug,
                created_at: new Date(),
                updated_at: new Date(),
              },
            ]);
            const [created] = await queryInterface.sequelize.query(
              'SELECT `id` FROM `blog_tags` WHERE `slug` = ? LIMIT 1',
              { replacements: [slug] }
            );
            tagId = created?.[0]?.id;
          }
          if (tagId) {
            try {
              await queryInterface.bulkInsert('blog_tag_maps', [
                { blog_id: row.id, tag_id: tagId },
              ]);
            } catch {
              /* duplicate */
            }
          }
        }
      }
      await queryInterface.removeColumn('blogs', 'tags');
    }

    // Ensure category_id required — assign first category if missing
    await queryInterface.sequelize.query(`
      UPDATE \`blogs\`
      SET \`category_id\` = (
        SELECT id FROM \`blog_categories\` WHERE deleted_at IS NULL ORDER BY id ASC LIMIT 1
      )
      WHERE \`category_id\` IS NULL
    `);

    await queryInterface.changeColumn('blogs', 'category_id', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'blog_categories', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });

    try {
      await queryInterface.addIndex('blogs', ['is_featured'], {
        name: 'blogs_is_featured',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('blogs', ['display_order'], {
        name: 'blogs_display_order',
      });
    } catch {
      /* exists */
    }
    try {
      await queryInterface.addIndex('blogs', ['view_count'], {
        name: 'blogs_view_count',
      });
    } catch {
      /* exists */
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('blog_tag_maps');
    await queryInterface.dropTable('blog_tags');

    const blogs = await queryInterface.describeTable('blogs');
    const removeIfPresent = async (name) => {
      const current = await queryInterface.describeTable('blogs');
      if (current[name]) {
        await queryInterface.removeColumn('blogs', name);
      }
    };

    if (blogs.cover_image && !blogs.featured_image) {
      await queryInterface.renameColumn('blogs', 'cover_image', 'featured_image');
    }
    if (blogs.view_count && !blogs.views) {
      await queryInterface.renameColumn('blogs', 'view_count', 'views');
    }
    if (blogs.seo_title && !blogs.meta_title) {
      await queryInterface.renameColumn('blogs', 'seo_title', 'meta_title');
    }
    if (blogs.seo_description && !blogs.meta_description) {
      await queryInterface.renameColumn(
        'blogs',
        'seo_description',
        'meta_description'
      );
    }
    if (blogs.seo_keywords && !blogs.meta_keywords) {
      await queryInterface.renameColumn('blogs', 'seo_keywords', 'meta_keywords');
    }

    await removeIfPresent('banner_image');
    await removeIfPresent('gallery_images');
    await removeIfPresent('reading_time');
    await removeIfPresent('is_featured');
    await removeIfPresent('allow_comments');
    await removeIfPresent('display_order');
    await removeIfPresent('canonical_url');
    await removeIfPresent('created_by');
    await removeIfPresent('updated_by');

    await queryInterface.sequelize.query(`
      ALTER TABLE \`blogs\`
      MODIFY COLUMN \`status\`
      ENUM('draft', 'published', 'archived')
      NOT NULL DEFAULT 'draft'
    `);

    const cats = await queryInterface.describeTable('blog_categories');
    if (!cats.is_active) {
      await queryInterface.addColumn('blog_categories', 'is_active', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      });
    }
    if (cats.status) {
      await queryInterface.removeColumn('blog_categories', 'status');
    }
    if (cats.display_order) {
      await queryInterface.removeColumn('blog_categories', 'display_order');
    }
    if (cats.deleted_at) {
      await queryInterface.removeColumn('blog_categories', 'deleted_at');
    }
  },
};
