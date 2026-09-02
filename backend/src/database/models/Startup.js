import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { STARTUP_STATUS, STARTUP_STAGE } from '../../constants/index.js';

class Startup extends BaseModel {
  static initModel(sequelize) {
    Startup.init(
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
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: { name: 'startups_slug_unique', msg: 'Slug must be unique' },
        },
        tagline: {
          type: DataTypes.STRING(300),
          allowNull: true,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        image: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        category: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        stage: {
          type: DataTypes.ENUM(...Object.values(STARTUP_STAGE)),
          allowNull: false,
          defaultValue: STARTUP_STAGE.IDEA,
        },
        technology: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        projectUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'project_url',
        },
        demoUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'demo_url',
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
          type: DataTypes.ENUM(...Object.values(STARTUP_STATUS)),
          allowNull: false,
          defaultValue: STARTUP_STATUS.ACTIVE,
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
        modelName: 'Startup',
        tableName: 'startups',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['stage'] },
          { fields: ['display_order'] },
          { fields: ['slug'], unique: true, name: 'startups_slug_unique' },
        ],
      }
    );
    return Startup;
  }

  static associate(models) {
    Startup.belongsTo(models.Admin, { foreignKey: 'createdBy', as: 'creator' });
    Startup.belongsTo(models.Admin, { foreignKey: 'updatedBy', as: 'updater' });
  }
}

export default Startup;
