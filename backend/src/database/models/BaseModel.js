import { Model } from 'sequelize';

/**
 * BaseModel — shared conventions for all AppZ models.
 *
 * Provides:
 * - timestamps (createdAt / updatedAt)
 * - underscored column naming
 * - freezeTableName via global define
 * - paranoid (soft-delete) ready — enable per subclass with `paranoid: true`
 */
class BaseModel extends Model {
  /**
   * Default init options merged into every model.
   * Subclasses call: Super.init(attributes, { sequelize, modelName, ...BaseModel.baseOptions() })
   */
  static baseOptions(overrides = {}) {
    return {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
      paranoid: false,
      ...overrides,
    };
  }

  /**
   * Convert instance to a plain JSON object excluding sensitive fields.
   */
  toSafeJSON(exclude = ['password']) {
    const values = { ...this.get() };
    exclude.forEach((field) => {
      delete values[field];
    });
    return values;
  }
}

export default BaseModel;
