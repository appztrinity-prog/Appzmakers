/**
 * Shared column definitions for Sequelize migrations (ES Module).
 */
export const timestamps = (Sequelize) => ({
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
});

export const softDelete = (Sequelize) => ({
  deleted_at: {
    type: Sequelize.DATE,
    allowNull: true,
    defaultValue: null,
  },
});

export const publishStatus = (Sequelize) => ({
  type: Sequelize.ENUM('draft', 'published', 'archived'),
  allowNull: false,
  defaultValue: 'draft',
});

export const slug = (Sequelize) => ({
  type: Sequelize.STRING(191),
  allowNull: false,
  unique: true,
});

export const metaFields = (Sequelize) => ({
  meta_title: {
    type: Sequelize.STRING(255),
    allowNull: true,
  },
  meta_description: {
    type: Sequelize.STRING(500),
    allowNull: true,
  },
  meta_keywords: {
    type: Sequelize.STRING(500),
    allowNull: true,
  },
});

export default {
  timestamps,
  softDelete,
  publishStatus,
  slug,
  metaFields,
};
