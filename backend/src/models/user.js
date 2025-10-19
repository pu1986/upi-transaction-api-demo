// backend/src/models/user.js
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    email: { type: DataTypes.STRING, unique: true },
    password_hash: DataTypes.STRING,
    role: { type: DataTypes.STRING, defaultValue: 'user' }
  }, { tableName: 'users', timestamps: true });
  return User;
};
