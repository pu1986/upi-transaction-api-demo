// backend/src/models/audit.js
module.exports = (sequelize, DataTypes) => {
  const Audit = sequelize.define('Audit', {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    transaction_id: DataTypes.UUID,
    event_type: DataTypes.STRING,
    payload: DataTypes.JSONB
  }, { tableName: 'transaction_audit', timestamps: true });
  return Audit;
};
