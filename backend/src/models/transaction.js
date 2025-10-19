// backend/src/models/transaction.js
module.exports = (sequelize, DataTypes) => {
  const Transaction = sequelize.define('Transaction', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    idempotency_key: { type: DataTypes.STRING, unique: true },
    payer_vpa: DataTypes.STRING,
    payee_vpa: DataTypes.STRING,
    amount: DataTypes.DECIMAL(12,2),
    status: DataTypes.STRING,
    attempts: { type: DataTypes.INTEGER, defaultValue: 0 },
    last_error: DataTypes.TEXT,
    gateway_ref: DataTypes.STRING,
    metadata: DataTypes.JSONB
  }, { tableName: 'transactions', timestamps: true });
  return Transaction;
};
