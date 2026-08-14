import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { TEAM_STATUS } from '../../constants/index.js';

/**
 * TeamMember Model — people belonging to a Team (department).
 * Soft-deleted via paranoid mode.
 */
class TeamMember extends BaseModel {
  static initModel(sequelize) {
    TeamMember.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        teamId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'team_id',
        },
        fullName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          field: 'full_name',
          validate: {
            notEmpty: { msg: 'Full name is required' },
          },
        },
        designation: {
          type: DataTypes.STRING(150),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Designation is required' },
          },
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
        coverImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'cover_image',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: true,
          validate: {
            isEmailOrEmpty(value) {
              if (value && value.length > 0) {
                const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
                if (!ok) {
                  throw new Error('Must be a valid email address');
                }
              }
            },
          },
        },
        phone: {
          type: DataTypes.STRING(30),
          allowNull: true,
        },
        linkedin: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        github: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        portfolio: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        experienceYears: {
          type: DataTypes.DECIMAL(4, 1),
          allowNull: true,
          field: 'experience_years',
        },
        skills: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        technologies: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        achievements: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        isFeatured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_featured',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(TEAM_STATUS)),
          allowNull: false,
          defaultValue: TEAM_STATUS.ACTIVE,
        },
      },
      {
        sequelize,
        modelName: 'TeamMember',
        tableName: 'team_members',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['team_id'] },
          { fields: ['status'] },
          { fields: ['is_featured'] },
          { fields: ['display_order'] },
        ],
      }
    );

    return TeamMember;
  }

  static associate(models) {
    TeamMember.belongsTo(models.Team, {
      foreignKey: 'teamId',
      as: 'team',
    });
    TeamMember.belongsToMany(models.CaseStudy, {
      through: models.TeamMemberCaseStudy,
      foreignKey: 'teamMemberId',
      otherKey: 'caseStudyId',
      as: 'caseStudies',
    });
  }
}

export default TeamMember;
