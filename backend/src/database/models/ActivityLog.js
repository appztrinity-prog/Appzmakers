import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

class ActivityLog extends BaseModel {
  static initModel(sequelize) {
    ActivityLog.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        adminId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'admin_id',
        },
        action: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        entityType: {
          type: DataTypes.STRING(100),
          allowNull: true,
          field: 'entity_type',
        },
        entityId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'entity_id',
        },
        details: {
          type: DataTypes.JSON,
          allowNull: true,
        },
        ipAddress: {
          type: DataTypes.STRING(45),
          allowNull: true,
          field: 'ip_address',
        },
      },
      {
        sequelize,
        modelName: 'ActivityLog',
        tableName: 'activity_logs',
        ...BaseModel.baseOptions({
          updatedAt: false,
          paranoid: false,
        }),
        indexes: [
          { fields: ['admin_id'] },
          { fields: ['entity_type', 'entity_id'] },
          { fields: ['action'] },
          { fields: ['created_at'] },
        ],
      }
    );
    return ActivityLog;
  }

  static associate(models) {
    ActivityLog.belongsTo(models.Admin, {
      foreignKey: 'admin_id',
      as: 'admin',
    });
  }
}

export default ActivityLog;
