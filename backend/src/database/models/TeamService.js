import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * Junction: Team ↔ Service (services this team delivers).
 */
class TeamService extends BaseModel {
  static initModel(sequelize) {
    TeamService.init(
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
        serviceId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          field: 'service_id',
        },
      },
      {
        sequelize,
        modelName: 'TeamService',
        tableName: 'team_services',
        ...BaseModel.baseOptions({
          timestamps: false,
          paranoid: false,
        }),
        indexes: [
          {
            unique: true,
            fields: ['team_id', 'service_id'],
            name: 'team_service_unique',
          },
          { fields: ['team_id'] },
          { fields: ['service_id'] },
        ],
      }
    );

    return TeamService;
  }

  static associate(models) {
    TeamService.belongsTo(models.Team, {
      foreignKey: 'teamId',
      as: 'team',
    });
    TeamService.belongsTo(models.Service, {
      foreignKey: 'serviceId',
      as: 'service',
    });
  }
}

export default TeamService;
