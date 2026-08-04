import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * Admin Model
 * Table: admins
 *
 * Password hashing is intentionally deferred to the Auth service layer.
 * Role defaults to "admin".
 */
class Admin extends BaseModel {
  static initModel(sequelize) {
    Admin.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        fullName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'full_name',
          validate: {
            notEmpty: { msg: 'Full name is required' },
            len: {
              args: [2, 150],
              msg: 'Full name must be between 2 and 150 characters',
            },
          },
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: {
            name: 'admins_email_unique',
            msg: 'Email address is already registered',
          },
          validate: {
            isEmail: { msg: 'Must be a valid email address' },
            notEmpty: { msg: 'Email is required' },
          },
        },
        password: {
          type: DataTypes.STRING(255),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Password is required' },
          },
        },
        role: {
          type: DataTypes.STRING(50),
          allowNull: false,
          defaultValue: 'admin',
          validate: {
            isIn: {
              args: [['super_admin', 'admin', 'content_manager', 'manager']],
              msg: 'Role must be super_admin, admin, content_manager, or manager',
            },
          },
        },
        profileImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'profile_image',
          defaultValue: null,
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_active',
        },
        lastLogin: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'last_login',
          defaultValue: null,
        },
        passwordResetToken: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'password_reset_token',
          defaultValue: null,
        },
        passwordResetExpires: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'password_reset_expires',
          defaultValue: null,
        },
      },
      {
        sequelize,
        modelName: 'Admin',
        tableName: 'admins',
        ...BaseModel.baseOptions(),
        indexes: [
          { fields: ['role'], name: 'admins_role_idx' },
          { fields: ['is_active'], name: 'admins_is_active_idx' },
        ],
      }
    );

    return Admin;
  }

  /**
   * Define associations when related models exist.
   */
  static associate(models) {
    Admin.hasMany(models.Blog, {
      foreignKey: 'author_id',
      as: 'blogs',
    });
    Admin.hasMany(models.Consultation, {
      foreignKey: 'assigned_admin_id',
      as: 'assignedConsultations',
    });
    Admin.hasMany(models.Quotation, {
      foreignKey: 'assigned_admin_id',
      as: 'assignedQuotations',
    });
    Admin.hasMany(models.ActivityLog, {
      foreignKey: 'admin_id',
      as: 'activityLogs',
    });
    Admin.hasMany(models.Service, {
      foreignKey: 'createdBy',
      as: 'createdServices',
    });
    Admin.hasMany(models.Service, {
      foreignKey: 'updatedBy',
      as: 'updatedServices',
    });
  }
}

export default Admin;
