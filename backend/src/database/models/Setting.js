import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { SETTING_TYPE } from '../../constants/index.js';

class Setting extends BaseModel {
  static initModel(sequelize) {
    Setting.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        group: {
          type: DataTypes.STRING(100),
          allowNull: false,
          defaultValue: 'general',
        },
        key: {
          type: DataTypes.STRING(150),
          allowNull: false,
        },
        value: {
          type: DataTypes.TEXT('long'),
          allowNull: true,
        },
        type: {
          type: DataTypes.ENUM(...Object.values(SETTING_TYPE)),
          allowNull: false,
          defaultValue: SETTING_TYPE.STRING,
        },
        isPublic: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_public',
        },
        description: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: 'Setting',
        tableName: 'settings',
        ...BaseModel.baseOptions(),
        indexes: [
          {
            unique: true,
            fields: ['group', 'key'],
            name: 'settings_group_key_unique',
          },
          { fields: ['is_public'] },
        ],
      }
    );
    return Setting;
  }

  static associate() {}
}

export default Setting;
