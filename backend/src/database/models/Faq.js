import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { FAQ_SECTION, FAQ_STATUS } from '../../constants/index.js';

/**
 * FAQ — homepage, services, careers, and contact questions managed from admin.
 */
class Faq extends BaseModel {
  static initModel(sequelize) {
    Faq.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        question: {
          type: DataTypes.STRING(500),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Question is required' },
          },
        },
        answer: {
          type: DataTypes.TEXT,
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Answer is required' },
          },
        },
        section: {
          type: DataTypes.ENUM(...Object.values(FAQ_SECTION)),
          allowNull: false,
          defaultValue: FAQ_SECTION.HOME,
        },
        isFeatured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_featured',
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(FAQ_STATUS)),
          allowNull: false,
          defaultValue: FAQ_STATUS.DRAFT,
        },
        createdBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'created_by',
        },
        updatedBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: 'updated_by',
        },
      },
      {
        sequelize,
        modelName: 'Faq',
        tableName: 'faqs',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['section'] },
          { fields: ['is_featured'] },
          { fields: ['display_order'] },
        ],
      }
    );

    return Faq;
  }

  static associate(models) {
    Faq.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    Faq.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
  }
}

export default Faq;
