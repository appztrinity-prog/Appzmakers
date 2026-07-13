import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { FORM_STATUS } from '../../constants/index.js';

class ContactMessage extends BaseModel {
  static initModel(sequelize) {
    ContactMessage.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        fullName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'full_name',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
        },
        phone: {
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        subject: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        message: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        status: {
          type: DataTypes.ENUM(...Object.values(FORM_STATUS)),
          allowNull: false,
          defaultValue: FORM_STATUS.NEW,
        },
      },
      {
        sequelize,
        modelName: 'ContactMessage',
        tableName: 'contact_messages',
        ...BaseModel.baseOptions(),
        indexes: [
          { fields: ['status'] },
          { fields: ['email'] },
        ],
      }
    );
    return ContactMessage;
  }

  static associate() {}
}

export default ContactMessage;
