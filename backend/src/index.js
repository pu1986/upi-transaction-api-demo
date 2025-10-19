// backend/src/index.js (with CORS)
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
dotenv.config();
const cors = require('cors');

const db = require('./models');
const auth = require('./controllers/auth');
const txn = require('./controllers/transaction');
const admin = require('./controllers/admin');
const worker = require('./workers/transactionWorker');
const jwt = require('jsonwebtoken');

const app = express();
app.use(helmet());
app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173', methods: ['GET','POST','PUT','DELETE'] }));
app.use(rateLimit({ windowMs: 1000*60, max: 200 }));

// Auth routes
app.post('/auth/register', auth.register);
app.post('/auth/login', auth.login);

// UPI transaction routes
app.post('/api/v1/upi/transactions', txn.initiate);
app.get('/api/v1/upi/transactions/:id', txn.status);
app.post('/api/v1/upi/transactions/:id/callback', txn.callback);

// Admin route - simple RBAC check
const ensureAdmin = (req,res,next)=>{
  const authHeader = req.get('Authorization') || '';
  const token = authHeader.replace('Bearer ','') || null;
  if (!token) return res.status(401).json({ error: 'unauthorized' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
    req.user = payload;
    next();
  } catch(e){ return res.status(401).json({ error: 'invalid token' }); }
};
app.get('/api/v1/admin/reports', ensureAdmin, admin.reports);

const start = async ()=> {
  await db.sequelize.authenticate();
  console.log('DB connected');
  await db.sequelize.sync({ alter: true });
  app.listen(process.env.PORT || 4000, ()=> console.log('Backend listening on', process.env.PORT || 4000));
  require('./mockGatewayServer');
  worker.run().catch(e=>console.error('worker error', e));
};
start();
