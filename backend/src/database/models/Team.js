import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { TEAM_STATUS, TEAM_SECTION } from '../../constants/index.js';

/**
 * Team Model — delivery / project teams with lead, members, services, and case studies.
 * Soft-deleted via paranoid mode.
 */
class Team extends BaseModel {
  static initModel(sequelize) {
    Team.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING(150),
          allowNull: false,
          validate: {
            notEmpty: { msg: 'Team name is required' },
          },
        },
        slug: {
          type: DataTypes.STRING(191),
          allowNull: false,
          unique: {
            name: 'teams_slug_unique',
            msg: 'Slug must be unique',
          },
        },
        logo: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        leadName: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'lead_name',
        },
        leadPosition: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'lead_position',
        },
        leadImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'lead_image',
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        mentorshipTopics: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: null,
          field: 'mentorship_topics',
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: true,
        },
        phone: {
          type: DataTypes.STRING(30),
          allowNull: true,
        },
        location: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        website: {
          type: DataTypes.STRING(500),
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
        facebook: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        instagram: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        youtube: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        education: {
          type: DataTypes.JSON,
          allowNull: true,
        },
        achievements: {
          type: DataTypes.JSON,
          allowNull: true,
        },
        section: {
          type: DataTypes.ENUM(...Object.values(TEAM_SECTION)),
          allowNull: false,
          defaultValue: TEAM_SECTION.FAMILY,
        },
        leadershipRole: {
          type: DataTypes.STRING(150),
          allowNull: true,
          field: 'leadership_role',
        },
        displayOrder: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
        },
        status: {
          type: DataTypes.ENUM(...Object.values(TEAM_STATUS)),
          allowNull: false,
          defaultValue: TEAM_STATUS.ACTIVE,
        },
      },
      {
        sequelize,
        modelName: 'Team',
        tableName: 'teams',
        ...BaseModel.baseOptions({ paranoid: true }),
        indexes: [
          { fields: ['status'] },
          { fields: ['section'] },
          { fields: ['display_order'] },
          { fields: ['slug'], unique: true, name: 'teams_slug_unique' },
        ],
      }
    );

    return Team;
  }

  static associate(models) {
    Team.hasMany(models.TeamMember, {
      foreignKey: 'teamId',
      as: 'members',
    });

    Team.belongsToMany(models.CaseStudy, {
      through: models.TeamCaseStudy,
      foreignKey: 'teamId',
      otherKey: 'caseStudyId',
      as: 'caseStudies',
    });

    Team.belongsToMany(models.Service, {
      through: models.TeamService,
      foreignKey: 'teamId',
      otherKey: 'serviceId',
      as: 'services',
    });
  }
}

export default Team;
