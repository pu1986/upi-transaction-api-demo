// backend/src/scripts/migrate.js
const db = require('../models');
(async ()=> { await db.sequelize.sync({ alter: true }); console.log('migrated'); process.exit(0); })();
