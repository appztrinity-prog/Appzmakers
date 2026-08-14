import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * Junction: TeamMember ↔ CaseStudy (many-to-many).
 */
class TeamMemberCaseStudy extends BaseModel {
  static initModel(sequelize) {
    TeamMemberCaseStudy.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        teamMemberId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'team_member_id',
        },
        caseStudyId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'case_study_id',
        },
      },
      {
        sequelize,
        modelName: 'TeamMemberCaseStudy',
        tableName: 'team_member_case_studies',
        ...BaseModel.baseOptions({
          timestamps: false,
          paranoid: false,
        }),
        indexes: [
          {
            unique: true,
            fields: ['team_member_id', 'case_study_id'],
            name: 'team_member_case_study_unique',
          },
          { fields: ['team_member_id'] },
          { fields: ['case_study_id'] },
        ],
      }
    );

    return TeamMemberCaseStudy;
  }

  static associate(models) {
    TeamMemberCaseStudy.belongsTo(models.TeamMember, {
      foreignKey: 'teamMemberId',
      as: 'teamMember',
    });
    TeamMemberCaseStudy.belongsTo(models.CaseStudy, {
      foreignKey: 'caseStudyId',
      as: 'caseStudy',
    });
  }
}

export default TeamMemberCaseStudy;
