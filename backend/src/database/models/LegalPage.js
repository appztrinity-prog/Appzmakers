import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { LEGAL_PAGE_STATUS } from '../../constants/index.js';

/**
 * LegalPage — CMS pages such as Privacy Policy and Terms & Conditions.
 */
class LegalPage extends BaseModel {
  static initModel(sequelize) {
    LegalPage.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING(200),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Title is required' },
          },
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: true,
        },
        content: {
          type: DataTypes.TEXT('long'),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Content is required' },
          },
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(LEGAL_PAGE_STATUS)),
          allowNull: false,
          defaultValue: LEGAL_PAGE_STATUS.DRAFT,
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
        modelName: 'LegalPage',
        tableName: 'legal_pages',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [{ fields: ['status'] }, { fields: ['display_order'] }],
      }
    );

    return LegalPage;
  }

  static associate(models) {
    LegalPage.belongsTo(models.Admin, {
      foreignKey: 'createdBy',
      as: 'creator',
    });
    LegalPage.belongsTo(models.Admin, {
      foreignKey: 'updatedBy',
      as: 'updater',
    });
  }
}

export default LegalPage;
