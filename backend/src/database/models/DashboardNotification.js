import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { NOTIFICATION_TYPE } from '../../constants/index.js';

/**
 * DashboardNotification — in-app admin notifications.
 */
class DashboardNotification extends BaseModel {
  static initModel(sequelize) {
    DashboardNotification.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        type: {
          type: DataTypes.ENUM(...Object.values(NOTIFICATION_TYPE)),
          allowNull: false,
          defaultValue: NOTIFICATION_TYPE.SYSTEM,
        },
        title: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        message: {
          type: DataTypes.TEXT,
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
        isRead: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_read',
        },
      },
      {
        sequelize,
        modelName: 'DashboardNotification',
        tableName: 'dashboard_notifications',
        ...BaseModel.baseOptions({
          paranoid: false,
          updatedAt: false,
        }),
        indexes: [
          { fields: ['is_read'] },
          { fields: ['type'] },
          { fields: ['created_at'] },
        ],
      }
    );
    return DashboardNotification;
  }

  static associate() {}
}

export default DashboardNotification;
