/**
 * Migration: align products table with Products Management module schema.
 */
export default {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('products');

    // description required — fill nulls first
    await queryInterface.sequelize.query(`
      UPDATE \`products\`
      SET \`description\` = COALESCE(NULLIF(\`description\`, ''), \`title\`)
      WHERE \`description\` IS NULL OR \`description\` = ''
    `);

    await queryInterface.changeColumn('products', 'description', {
      type: Sequelize.TEXT('long'),
      allowNull: false,
    });

    // category (string)
    if (!table.category) {
      await queryInterface.addColumn('products', 'category', {
        type: Sequelize.STRING(100),
        allowNull: false,
        defaultValue: 'General',
      });
    }

    // logo
    if (!table.logo) {
      await queryInterface.addColumn('products', 'logo', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // featured_image → thumbnail
    if (table.featured_image && !table.thumbnail) {
      await queryInterface.renameColumn(
        'products',
        'featured_image',
        'thumbnail'
      );
    } else if (!table.thumbnail) {
      await queryInterface.addColumn('products', 'thumbnail', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // banner_image
    const afterThumb = await queryInterface.describeTable('products');
    if (!afterThumb.banner_image) {
      await queryInterface.addColumn('products', 'banner_image', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // gallery → gallery_images
    const afterBanner = await queryInterface.describeTable('products');
    if (afterBanner.gallery && !afterBanner.gallery_images) {
      await queryInterface.renameColumn(
        'products',
        'gallery',
        'gallery_images'
      );
    } else if (!afterBanner.gallery_images) {
      await queryInterface.addColumn('products', 'gallery_images', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }

    // technologies / platforms
    const afterGallery = await queryInterface.describeTable('products');
    if (!afterGallery.technologies) {
      await queryInterface.addColumn('products', 'technologies', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }
    if (!afterGallery.platforms) {
      await queryInterface.addColumn('products', 'platforms', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }

    // product links
    const afterTech = await queryInterface.describeTable('products');
    if (!afterTech.live_demo_url) {
      await queryInterface.addColumn('products', 'live_demo_url', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
    if (!afterTech.github_url) {
      await queryInterface.addColumn('products', 'github_url', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
    if (!afterTech.documentation_url) {
      await queryInterface.addColumn('products', 'documentation_url', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
    if (!afterTech.video_url) {
      await queryInterface.addColumn('products', 'video_url', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // sort_order → display_order
    const afterLinks = await queryInterface.describeTable('products');
    if (afterLinks.sort_order && !afterLinks.display_order) {
      await queryInterface.renameColumn(
        'products',
        'sort_order',
        'display_order'
      );
    } else if (!afterLinks.display_order) {
      await queryInterface.addColumn('products', 'display_order', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }

    // meta_* → seo_*
    const afterOrder = await queryInterface.describeTable('products');
    if (afterOrder.meta_title && !afterOrder.seo_title) {
      await queryInterface.renameColumn(
        'products',
        'meta_title',
        'seo_title'
      );
    } else if (!afterOrder.seo_title) {
      await queryInterface.addColumn('products', 'seo_title', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }

    const afterSeoTitle = await queryInterface.describeTable('products');
    if (afterSeoTitle.meta_description && !afterSeoTitle.seo_description) {
      await queryInterface.renameColumn(
        'products',
        'meta_description',
        'seo_description'
      );
    } else if (!afterSeoTitle.seo_description) {
      await queryInterface.addColumn('products', 'seo_description', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    const afterSeoDesc = await queryInterface.describeTable('products');
    if (afterSeoDesc.meta_keywords && !afterSeoDesc.seo_keywords) {
      await queryInterface.renameColumn(
        'products',
        'meta_keywords',
        'seo_keywords'
      );
    } else if (!afterSeoDesc.seo_keywords) {
      await queryInterface.addColumn('products', 'seo_keywords', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }

    // audit columns
    const afterSeo = await queryInterface.describeTable('products');
    if (!afterSeo.created_by) {
      await queryInterface.addColumn('products', 'created_by', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }
    if (!afterSeo.updated_by) {
      await queryInterface.addColumn('products', 'updated_by', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // Drop legacy commerce columns not used by this module
    const finalTable = await queryInterface.describeTable('products');
    if (finalTable.price) {
      await queryInterface.removeColumn('products', 'price');
    }
    if (finalTable.currency) {
      await queryInterface.removeColumn('products', 'currency');
    }

    // Indexes
    try {
      await queryInterface.addIndex('products', ['display_order'], {
        name: 'products_display_order',
      });
    } catch {
      /* may already exist */
    }
    try {
      await queryInterface.addIndex('products', ['category'], {
        name: 'products_category',
      });
    } catch {
      /* may already exist */
    }
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('products');

    if (table.created_by) {
      await queryInterface.removeColumn('products', 'created_by');
    }
    if (table.updated_by) {
      await queryInterface.removeColumn('products', 'updated_by');
    }
    if (table.video_url) {
      await queryInterface.removeColumn('products', 'video_url');
    }
    if (table.documentation_url) {
      await queryInterface.removeColumn('products', 'documentation_url');
    }
    if (table.github_url) {
      await queryInterface.removeColumn('products', 'github_url');
    }
    if (table.live_demo_url) {
      await queryInterface.removeColumn('products', 'live_demo_url');
    }
    if (table.platforms) {
      await queryInterface.removeColumn('products', 'platforms');
    }
    if (table.technologies) {
      await queryInterface.removeColumn('products', 'technologies');
    }
    if (table.banner_image) {
      await queryInterface.removeColumn('products', 'banner_image');
    }
    if (table.logo) {
      await queryInterface.removeColumn('products', 'logo');
    }
    if (table.category) {
      await queryInterface.removeColumn('products', 'category');
    }

    const mid = await queryInterface.describeTable('products');
    if (mid.gallery_images && !mid.gallery) {
      await queryInterface.renameColumn(
        'products',
        'gallery_images',
        'gallery'
      );
    }
    if (mid.thumbnail && !mid.featured_image) {
      await queryInterface.renameColumn(
        'products',
        'thumbnail',
        'featured_image'
      );
    }
    if (mid.display_order && !mid.sort_order) {
      await queryInterface.renameColumn(
        'products',
        'display_order',
        'sort_order'
      );
    }
    if (mid.seo_title && !mid.meta_title) {
      await queryInterface.renameColumn('products', 'seo_title', 'meta_title');
    }
    if (mid.seo_description && !mid.meta_description) {
      await queryInterface.renameColumn(
        'products',
        'seo_description',
        'meta_description'
      );
    }
    if (mid.seo_keywords && !mid.meta_keywords) {
      await queryInterface.renameColumn(
        'products',
        'seo_keywords',
        'meta_keywords'
      );
    }

    const restored = await queryInterface.describeTable('products');
    if (!restored.price) {
      await queryInterface.addColumn('products', 'price', {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      });
    }
    if (!restored.currency) {
      await queryInterface.addColumn('products', 'currency', {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultValue: 'INR',
      });
    }

    await queryInterface.changeColumn('products', 'description', {
      type: Sequelize.TEXT('long'),
      allowNull: true,
    });
  },
};
