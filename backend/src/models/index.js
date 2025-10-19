// backend/src/models/index.js
const { Sequelize, DataTypes } = require('sequelize');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config();
const sequelize = new Sequelize(process.env.DATABASE_URL, { dialect: 'postgres', logging: false });

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

const User = require('./user')(sequelize, DataTypes);
const Transaction = require('./transaction')(sequelize, DataTypes);
const Audit = require('./audit')(sequelize, DataTypes);
const Outbox = require('./outbox')(sequelize, DataTypes);

db.User = User;
db.Transaction = Transaction;
db.Audit = Audit;
db.Outbox = Outbox;

module.exports = db;
