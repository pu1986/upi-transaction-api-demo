// src/seedAdmin.js
const bcrypt = require('bcrypt');
const db = require('./models'); // index.js जैसा ही relative path

async function seed() {
  try {
    await db.sequelize.authenticate();
    console.log('DB connected (seed)');

    // अगर पहले से admin मौजूद है तो delete कर दो
    await db.User.destroy({
      where: { email: 'admin@example.com' },
      force: true
    });
    console.log('Old admin (if any) deleted');

    // नया hash बनाओ
    const plainPassword = 'password'; // <-- चाहो तो बदल सकते हो
    const hash = await bcrypt.hash(plainPassword, 10);

    // नया admin बनाओ (model attributes को अपने models के अनुसार adjust करो)
    const user = await db.User.create({
      email: 'admin@example.com',
      password_hash: hash,
      role: 'admin'
    });

    console.log('Admin seeded:', user.email);
    console.log('Login with:', user.email, 'password:', plainPassword);
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
