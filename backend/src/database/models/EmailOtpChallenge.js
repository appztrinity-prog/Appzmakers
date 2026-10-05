import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';
import { EMAIL_OTP_PURPOSE } from '../../constants/index.js';

class EmailOtpChallenge extends BaseModel {
  static initModel(sequelize) {
    EmailOtpChallenge.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING(191),
          allowNull: false,
        },
        purpose: {
          type: DataTypes.ENUM(...Object.values(EMAIL_OTP_PURPOSE)),
          allowNull: false,
        },
        otpHash: {
          type: DataTypes.STRING(64),
          allowNull: false,
          field: 'otp_hash',
        },
        attempts: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
        },
        expiresAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'expires_at',
        },
        verifiedTokenHash: {
          type: DataTypes.STRING(64),
          allowNull: true,
          field: 'verified_token_hash',
        },
        verifiedExpiresAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'verified_expires_at',
        },
      },
      {
        sequelize,
        modelName: 'EmailOtpChallenge',
        tableName: 'email_otp_challenges',
        ...BaseModel.baseOptions({ paranoid: false, updatedAt: false }),
        indexes: [
          { fields: ['email', 'purpose'] },
          { fields: ['expires_at'] },
        ],
      }
    );
    return EmailOtpChallenge;
  }
}

export default EmailOtpChallenge;
