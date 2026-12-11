import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { ASR_STATUS } from '../../constants/index.js';

class SocialResponsibility extends BaseModel {
  static initModel(sequelize) {
    SocialResponsibility.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING(200),
          allowNull: false,
          validate: { notEmpty: { msg: 'Title is required' } },
        },
        slug: {
          type: DataTypes.STRING(220),
          allowNull: true,
          unique: true,
        },
        shortDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'short_description',
        },
        description: {
          type: DataTypes.TEXT('long'),
          allowNull: true,
        },
        icon: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        bannerImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'banner_image',
        },
        images: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        videoUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'video_url',
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(ASR_STATUS)),
          allowNull: false,
          defaultValue: ASR_STATUS.ACTIVE,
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
        modelName: 'SocialResponsibility',
        tableName: 'social_responsibilities',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [{ fields: ['status'] }, { fields: ['display_order'] }],
      }
    );
    return SocialResponsibility;
  }

  static associate(models) {
    SocialResponsibility.belongsTo(models.Admin, { foreignKey: 'createdBy', as: 'creator' });
    SocialResponsibility.belongsTo(models.Admin, { foreignKey: 'updatedBy', as: 'updater' });
  }
}

export default SocialResponsibility;
