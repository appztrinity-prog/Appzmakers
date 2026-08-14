import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * Junction: Team ↔ CaseStudy (completed case studies for a team).
 */
class TeamCaseStudy extends BaseModel {
  static initModel(sequelize) {
    TeamCaseStudy.init(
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
        caseStudyId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'case_study_id',
        },
      },
      {
        sequelize,
        modelName: 'TeamCaseStudy',
        tableName: 'team_case_studies',
        ...BaseModel.baseOptions({
          timestamps: false,
          paranoid: false,
        }),
        indexes: [
          {
            unique: true,
            fields: ['team_id', 'case_study_id'],
            name: 'team_case_study_unique',
          },
          { fields: ['team_id'] },
          { fields: ['case_study_id'] },
        ],
      }
    );

    return TeamCaseStudy;
  }

  static associate(models) {
    TeamCaseStudy.belongsTo(models.Team, {
      foreignKey: 'teamId',
      as: 'team',
    });
    TeamCaseStudy.belongsTo(models.CaseStudy, {
      foreignKey: 'caseStudyId',
      as: 'caseStudy',
    });
  }
}

export default TeamCaseStudy;
