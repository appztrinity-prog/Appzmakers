import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

class TeamMember extends BaseModel {
  static initModel(sequelize) {
    TeamMember.init(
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
        designation: {
          type: DataTypes.STRING(150),
          allowNull: false,
        },
        department: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        bio: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        profileImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'profile_image',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: true,
        },
        phone: {
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        linkedin: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        twitter: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        github: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        sortOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'sort_order',
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_active',
        },
      },
      {
        sequelize,
        modelName: 'TeamMember',
        tableName: 'team_members',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [{ fields: ['is_active'] }],
      }
    );
    return TeamMember;
  }

  static associate() {}
}

export default TeamMember;
