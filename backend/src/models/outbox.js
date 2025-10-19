// backend/src/models/outbox.js
module.exports = (sequelize, DataTypes) => {
  const Outbox = sequelize.define('Outbox', {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    aggregate_id: DataTypes.UUID,
    event_type: DataTypes.STRING,
    payload: DataTypes.JSONB,
    processed: { type: DataTypes.BOOLEAN, defaultValue: false }
  }, { tableName: 'outbox_events', timestamps: true });
  return Outbox;
};
