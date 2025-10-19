// backend/src/controllers/admin.js
const db = require('../models');
const { Transaction } = db;
const reports = async (req,res) => {
  // basic report: last 50 transactions
  const rows = await Transaction.findAll({ order: [['createdAt','DESC']], limit: 50 });
  return res.json(rows);
};
module.exports = { reports };
